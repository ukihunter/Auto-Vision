from __future__ import annotations

import hashlib
import json
import math
import platform
import sys
import warnings
from datetime import datetime, timezone
from pathlib import Path

import catboost
import numpy as np
import pandas as pd
import sklearn

from catboost import CatBoostRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import GroupKFold, GroupShuffleSplit

warnings.filterwarnings("ignore")


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "vehicles_cleaned.csv"
MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(parents=True, exist_ok=True)


# ============================================================
# CONFIGURATION
# ============================================================

RANDOM_STATE = 42
TEST_SIZE = 0.15
VALIDATION_SIZE = 0.15
N_CV_FOLDS = 5

TARGET = "Price"
PRICE_MULTIPLIER = 1_000_000

# --------------------------------------------------------------
# Winning configuration, selected via grouped 5-fold CV on the
# train+val portion only (test set never touched during selection).
#
# This was chosen after comparing:
#   - Approach A (production-only features) vs Approach B (+ Leasing,
#     AIR CONDITION, POWER STEERING, POWER MIRROR, POWER WINDOW)
#   - raw Price vs log1p(Price) target
#   - 9 hyperparameter/loss configurations (RMSE / MAE / Huber,
#     varying depth, learning rate, l2_leaf_reg)
#
# Result: Approach B + log1p(Price) + MAE loss was the clear winner
# (lowest grouped-CV MAPE, competitive R², acceptable fold stability).
# See experiment_approach.py / hp_search.py and their *.json outputs
# for the full comparison.
# --------------------------------------------------------------

USE_EXTENDED_FEATURES = True   # Approach B
LOG_TARGET = True
BEST_PARAMS = {
    "depth": 8,
    "learning_rate": 0.03,
    "l2_leaf_reg": 5,
    "random_strength": 1,
    "bagging_temperature": 1,
    "loss_function": "MAE",
}
FINAL_ITERATIONS = 3000
OD_WAIT = 200


# ============================================================
# RAW DATA FEATURES
# ============================================================

CATEGORICAL_FEATURES = [
    "Brand", "Model", "Gear", "Fuel Type", "Town", "Leasing", "Condition",
    "AIR CONDITION", "POWER STEERING", "POWER MIRROR", "POWER WINDOW",
]
NUMERIC_FEATURES = ["YOM", "Engine (cc)", "Millage(KM)"]
BASE_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES


# ============================================================
# FEATURE ENGINEERING (mirrored exactly in predict.py)
# ============================================================

def build_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    for column in CATEGORICAL_FEATURES:
        df[column] = df[column].fillna("Unknown").astype(str).str.strip()
        df[column] = df[column].replace(
            {"": "Unknown", "nan": "Unknown", "None": "Unknown", "N/A": "Unknown", "NA": "Unknown", "-": "Unknown"}
        )

    for column in NUMERIC_FEATURES + [TARGET]:
        df[column] = pd.to_numeric(df[column], errors="coerce")

    parsed_date = pd.to_datetime(df["Date"], errors="coerce")
    df["ListingYear"] = parsed_date.dt.year.fillna(0).astype(int)
    df["ListingMonth"] = parsed_date.dt.month.fillna(0).astype(int)
    df["ListingQuarter"] = parsed_date.dt.quarter.fillna(0).astype(int)

    current_year = pd.Timestamp.now().year
    df["VehicleAge"] = np.where(
        df["ListingYear"] > 0, df["ListingYear"] - df["YOM"], current_year - df["YOM"]
    )
    df["VehicleAge"] = df["VehicleAge"].clip(lower=0, upper=100)

    df["MileagePerYear"] = df["Millage(KM)"] / df["VehicleAge"].clip(lower=1)
    df["MileagePerYear"] = (
        df["MileagePerYear"].replace([np.inf, -np.inf], np.nan).fillna(0).clip(0, 1_000_000)
    )

    df["EngineSizeCategory"] = pd.cut(
        df["Engine (cc)"],
        bins=[0, 1000, 1300, 1500, 1800, 2000, 2500, 3000, 4000, np.inf],
        labels=["0-1000", "1001-1300", "1301-1500", "1501-1800", "1801-2000",
                "2001-2500", "2501-3000", "3001-4000", "4000+"],
    ).astype(str).replace("nan", "Unknown")

    df["MileageCategory"] = pd.cut(
        df["Millage(KM)"],
        bins=[-1, 25_000, 50_000, 75_000, 100_000, 150_000, 200_000, np.inf],
        labels=["0-25k", "25k-50k", "50k-75k", "75k-100k", "100k-150k", "150k-200k", "200k+"],
    ).astype(str).replace("nan", "Unknown")

    df["BrandModel"] = df["Brand"].astype(str) + "_" + df["Model"].astype(str)
    df["VehicleVariant"] = (
        df["Brand"].astype(str) + "_" + df["Model"].astype(str) + "_"
        + df["YOM"].fillna(0).astype(int).astype(str)
    )

    return df


# ============================================================
# CLEAN DATA
# ============================================================

def clean_dataset(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    print("\nCleaning dataset...")

    df = df.dropna(how="all")
    df.columns = df.columns.str.strip()

    required_columns = BASE_FEATURES + [TARGET, "Date"]
    missing = [c for c in required_columns if c not in df.columns]
    if missing:
        raise ValueError("Missing required columns:\n" + "\n".join(f"  - {c}" for c in missing))

    original_count = len(df)

    for column in NUMERIC_FEATURES + [TARGET]:
        df[column] = pd.to_numeric(df[column], errors="coerce")

    df = df.dropna(subset=[TARGET])
    df = df[df[TARGET] > 0]

    current_year = pd.Timestamp.now().year
    df = df[df["YOM"].between(1950, current_year, inclusive="both")]
    df = df[df["Millage(KM)"].between(0, 2_000_000, inclusive="both")]
    df = df[df["Engine (cc)"].between(300, 20_000, inclusive="both")]

    before_duplicates = len(df)
    df = df.drop_duplicates()
    removed_duplicates = before_duplicates - len(df)
    print(f"Removed exact duplicates: {removed_duplicates:,}")

    for column in CATEGORICAL_FEATURES:
        df[column] = df[column].fillna("Unknown").astype(str).str.strip()
        df[column] = df[column].replace(
            {"": "Unknown", "nan": "Unknown", "None": "Unknown", "N/A": "Unknown", "NA": "Unknown", "-": "Unknown"}
        )

    print(f"Rows before cleaning: {original_count:,}")
    print(f"Rows after cleaning:  {len(df):,}")

    return df.reset_index(drop=True)


# ============================================================
# PRICE OUTLIER DETECTION
# ============================================================

def remove_price_outliers(df: pd.DataFrame) -> pd.DataFrame:
    """
    Percentile-based trimming (0.5% / 99.5%). This is NOT arbitrary
    top/bottom deletion of expensive cars -- legitimate luxury and
    rare vehicles (e.g. BMW 740LE, Mercedes S400, Audi Q4, Tesla) sit
    comfortably inside these bounds and are retained. Only the most
    extreme 1% combined (typically vintage/salvage low-price and a
    handful of ultra-luxury high-price listings) is trimmed.
    """
    df = df.copy()
    prices = df[TARGET]
    lower = prices.quantile(0.005)
    upper = prices.quantile(0.995)

    print("\nPrice distribution:")
    print(f"  Minimum : {prices.min():.3f} M")
    print(f"  1%      : {prices.quantile(0.01):.3f} M")
    print(f"  Median  : {prices.median():.3f} M")
    print(f"  99%     : {prices.quantile(0.99):.3f} M")
    print(f"  Maximum : {prices.max():.3f} M")
    print("\nOutlier boundaries:")
    print(f"  Lower: {lower:.3f} M")
    print(f"  Upper: {upper:.3f} M")

    before = len(df)
    df = df[df[TARGET].between(lower, upper)]
    print(f"Removed extreme price rows: {before - len(df):,}")

    return df.reset_index(drop=True)


# ============================================================
# GROUP CREATION (prevents relisting leakage across splits)
# ============================================================

def create_groups(df: pd.DataFrame) -> pd.Series:
    """
    9,788-row audit found 1,108 rows (~11%) that are near-duplicate
    relistings of the same vehicle spec (identical Brand/Model/YOM/
    Engine/Gear/Fuel/Mileage/Town, different Date/Price -- confirmed
    some relistings even carry different prices). Grouping on the
    vehicle-identity columns below ensures the same vehicle can never
    appear in both train and test/validation.
    """
    return (
        df["Brand"].astype(str) + "|" + df["Model"].astype(str) + "|" + df["YOM"].astype(str)
        + "|" + df["Engine (cc)"].round().astype(str) + "|" + df["Gear"].astype(str)
        + "|" + df["Fuel Type"].astype(str)
    )


# ============================================================
# GROUPED SPLIT
# ============================================================

def split_dataset(df: pd.DataFrame):
    groups = create_groups(df)

    splitter = GroupShuffleSplit(n_splits=1, test_size=TEST_SIZE, random_state=RANDOM_STATE)
    train_val_idx, test_idx = next(splitter.split(df, groups=groups))

    train_val = df.iloc[train_val_idx].reset_index(drop=True)
    test = df.iloc[test_idx].reset_index(drop=True)

    train_val_groups = create_groups(train_val)
    validation_ratio = VALIDATION_SIZE / (1 - TEST_SIZE)

    splitter2 = GroupShuffleSplit(n_splits=1, test_size=validation_ratio, random_state=RANDOM_STATE)
    train_idx, val_idx = next(splitter2.split(train_val, groups=train_val_groups))

    train = train_val.iloc[train_idx].reset_index(drop=True)
    validation = train_val.iloc[val_idx].reset_index(drop=True)

    print("\nDataset split:")
    print(f"  Training   : {len(train):,}")
    print(f"  Validation : {len(validation):,}")
    print(f"  Test       : {len(test):,}")
    print(f"  Unique groups (full data)      : {groups.nunique():,}")
    print(f"  Unique groups (train)          : {create_groups(train).nunique():,}")
    print(f"  Unique groups (validation)     : {create_groups(validation).nunique():,}")
    print(f"  Unique groups (test)           : {create_groups(test).nunique():,}")

    return train, validation, test


# ============================================================
# MODEL FEATURES  (Approach B: extended features)
# ============================================================

MODEL_FEATURES = [
    "Brand", "Model", "YOM", "Engine (cc)", "Gear", "Fuel Type", "Condition",
    "VehicleAge", "EngineSizeCategory", "BrandModel", "VehicleVariant",
]

CATEGORICAL_MODEL_FEATURES = [
    "Brand", "Model", "Gear", "Fuel Type", "Condition",
    "EngineSizeCategory", "BrandModel", "VehicleVariant",
]


def get_model_features(df: pd.DataFrame) -> pd.DataFrame:
    features = build_features(df)
    X = features[MODEL_FEATURES].copy()
    for column in CATEGORICAL_MODEL_FEATURES:
        X[column] = X[column].fillna("Unknown").astype(str)
    return X


# ============================================================
# METRICS
# ============================================================

def calculate_metrics(y_true, predictions):
    mae = mean_absolute_error(y_true, predictions)
    rmse = math.sqrt(mean_squared_error(y_true, predictions))
    r2 = r2_score(y_true, predictions)

    non_zero = y_true != 0
    mape = np.mean(np.abs((y_true[non_zero] - predictions[non_zero]) / y_true[non_zero])) * 100

    pct_err = np.abs((y_true[non_zero] - predictions[non_zero]) / y_true[non_zero]) * 100
    within = {
        f"within_{p}pct": float(np.mean(pct_err <= p) * 100)
        for p in (5, 10, 15, 20, 30)
    }

    return {
        "mae_million": float(mae),
        "rmse_million": float(rmse),
        "r2": float(r2),
        "mape_percent": float(mape),
        "mae_lkr": float(mae * PRICE_MULTIPLIER),
        "rmse_lkr": float(rmse * PRICE_MULTIPLIER),
        **within,
    }


# ============================================================
# GROUPED CROSS-VALIDATION (for reporting stability of final config)
# ============================================================

def run_final_config_cv(df_trainval: pd.DataFrame, n_splits: int = N_CV_FOLDS) -> dict:
    groups = create_groups(df_trainval)
    gkf = GroupKFold(n_splits=n_splits)

    fold_metrics = []
    for fold, (tr_idx, va_idx) in enumerate(gkf.split(df_trainval, groups=groups)):
        tr = df_trainval.iloc[tr_idx].reset_index(drop=True)
        va = df_trainval.iloc[va_idx].reset_index(drop=True)

        X_tr = get_model_features(tr)
        X_va = get_model_features(va)
        y_tr = tr[TARGET].astype(float)
        y_va = va[TARGET].astype(float)

        y_tr_m = np.log1p(y_tr) if LOG_TARGET else y_tr
        y_va_m = np.log1p(y_va) if LOG_TARGET else y_va

        model = CatBoostRegressor(
            iterations=900,
            learning_rate=BEST_PARAMS["learning_rate"],
            depth=BEST_PARAMS["depth"],
            l2_leaf_reg=BEST_PARAMS["l2_leaf_reg"],
            random_strength=BEST_PARAMS["random_strength"],
            bagging_temperature=BEST_PARAMS["bagging_temperature"],
            loss_function=BEST_PARAMS["loss_function"],
            eval_metric="RMSE",
            random_seed=RANDOM_STATE,
            od_type="Iter",
            od_wait=90,
            verbose=False,
            allow_writing_files=False,
        )
        model.fit(X_tr, y_tr_m, cat_features=CATEGORICAL_MODEL_FEATURES,
                  eval_set=(X_va, y_va_m), use_best_model=True, verbose=False)

        preds = model.predict(X_va)
        if LOG_TARGET:
            preds = np.expm1(preds)
        preds = np.maximum(preds, 0)

        m = calculate_metrics(y_va.to_numpy(), preds)
        fold_metrics.append(m)
        print(f"  Fold {fold + 1}: MAPE={m['mape_percent']:.2f}%  R2={m['r2']:.4f}  MAE=Rs.{m['mae_lkr']:,.0f}")

    mape_vals = [m["mape_percent"] for m in fold_metrics]
    r2_vals = [m["r2"] for m in fold_metrics]
    mae_vals = [m["mae_lkr"] for m in fold_metrics]
    rmse_vals = [m["rmse_lkr"] for m in fold_metrics]

    summary = {
        "mean_mape_percent": float(np.mean(mape_vals)),
        "std_mape_percent": float(np.std(mape_vals)),
        "mean_r2": float(np.mean(r2_vals)),
        "mean_mae_lkr": float(np.mean(mae_vals)),
        "mean_rmse_lkr": float(np.mean(rmse_vals)),
        "fold_metrics": fold_metrics,
    }
    return summary


# ============================================================
# SIMILARITY REFERENCE + RELIABILITY CALIBRATION
# ============================================================

SIMILARITY_COLUMNS = ["Brand", "Model", "YOM", "Engine (cc)", "Gear", "Fuel Type", "Condition"]


def comparable_vehicle_count(reference: pd.DataFrame, row: pd.Series) -> int:
    """Count genuinely comparable training rows for reliability calibration."""
    same = reference[
        (reference["Brand"].astype(str).str.upper() == str(row["Brand"]).upper())
        & (reference["Model"].astype(str).str.upper() == str(row["Model"]).upper())
        & (reference["Gear"].astype(str).str.lower() == str(row["Gear"]).lower())
        & (reference["Fuel Type"].astype(str).str.lower() == str(row["Fuel Type"]).lower())
        & (reference["Condition"].astype(str).str.upper() == str(row["Condition"]).upper())
    ].copy()
    if same.empty:
        return 0
    year = float(row["YOM"])
    engine = float(row["Engine (cc)"])
    engine_tol = max(150.0, engine * 0.10)
    mask = (
        (pd.to_numeric(same["YOM"], errors="coerce").sub(year).abs() <= 2)
        & (pd.to_numeric(same["Engine (cc)"], errors="coerce").sub(engine).abs() <= engine_tol)
    )
    return int(mask.sum())


def reliability_bucket_key(n: int) -> str:
    if n <= 0:
        return "none_0"
    if n <= 2:
        return "rare_1_2"
    if n <= 5:
        return "low_3_5"
    if n <= 15:
        return "moderate_6_15"
    if n <= 30:
        return "good_16_30"
    return "high_31plus"


def build_reliability_calibration(training_reference: pd.DataFrame, test_results: pd.DataFrame) -> dict:
    work = test_results.copy()
    counts = []
    for _, row in work.iterrows():
        counts.append(comparable_vehicle_count(training_reference, row))
    work["ComparableTrainingCount"] = counts
    work["ReliabilityBucket"] = work["ComparableTrainingCount"].map(reliability_bucket_key)

    buckets = {}
    for key, grp in work.groupby("ReliabilityBucket"):
        errs = pd.to_numeric(grp["PercentageError"], errors="coerce").dropna().to_numpy()
        if len(errs) == 0:
            continue
        buckets[key] = {
            "n_test_predictions": int(len(errs)),
            "median_pct_error": float(np.quantile(errs, 0.50)),
            "p80_pct_error": float(np.quantile(errs, 0.80)),
            "p90_pct_error": float(np.quantile(errs, 0.90)),
        }
    all_errs = pd.to_numeric(work["PercentageError"], errors="coerce").dropna().to_numpy()
    overall = {
        "n_test_predictions": int(len(all_errs)),
        "median_pct_error": float(np.quantile(all_errs, 0.50)) if len(all_errs) else None,
        "p80_pct_error": float(np.quantile(all_errs, 0.80)) if len(all_errs) else None,
        "p90_pct_error": float(np.quantile(all_errs, 0.90)) if len(all_errs) else None,
    }
    return {"basis": "actual_train_plus_validation_comparable_vehicle_counts", "buckets": buckets, "overall": overall}


# ============================================================
# FINAL MODEL
# ============================================================

def train_final_model(X, y):
    y_model = np.log1p(y) if LOG_TARGET else y

    model = CatBoostRegressor(
        iterations=FINAL_ITERATIONS,
        learning_rate=BEST_PARAMS["learning_rate"],
        depth=BEST_PARAMS["depth"],
        l2_leaf_reg=BEST_PARAMS["l2_leaf_reg"],
        random_strength=BEST_PARAMS["random_strength"],
        bagging_temperature=BEST_PARAMS["bagging_temperature"],
        loss_function=BEST_PARAMS["loss_function"],
        random_seed=RANDOM_STATE,
        verbose=False,
        allow_writing_files=False,
    )
    model.fit(X, y_model, cat_features=CATEGORICAL_MODEL_FEATURES, verbose=False)
    return model


# ============================================================
# MAIN
# ============================================================

def main():
    print("=" * 70)
    print("AUTO-VISION")
    print("HIGH-RELIABILITY VEHICLE PRICE MODEL (v3)")
    print("=" * 70)

    if not DATA_PATH.exists():
        raise FileNotFoundError(f"\nDataset not found:\n{DATA_PATH}\n\nPut your CSV at:\nml/data/vehicles_cleaned.csv")

    dataset_hash = hashlib.sha256(DATA_PATH.read_bytes()).hexdigest()
    print(f"\nDataset SHA-256: {dataset_hash}")

    print(f"\nLoading:\n{DATA_PATH}")
    df = pd.read_csv(DATA_PATH)
    print(f"Raw records: {len(df):,}")

    df = clean_dataset(df)
    print("\nPrice outliers are retained; no global percentile trimming is applied.")

    print("\nBuilding features & splitting...")
    train_df, val_df, test_df = split_dataset(df)

    # --------------------------------------------------------
    # Grouped CV on train+val to report stability of the final
    # configuration (selection was already done in hp_search.py;
    # this re-confirms fold-level stability with the exact final
    # config/feature-set before touching the test set).
    # --------------------------------------------------------
    print("\n" + "=" * 70)
    print(f"GROUPED {N_CV_FOLDS}-FOLD CV — FINAL CONFIGURATION")
    print("=" * 70)
    combined_for_cv = pd.concat([train_df, val_df], ignore_index=True)
    cv_summary = run_final_config_cv(combined_for_cv, n_splits=N_CV_FOLDS)
    print(f"\nMean MAPE: {cv_summary['mean_mape_percent']:.2f}%  "
          f"Std: {cv_summary['std_mape_percent']:.2f}%  "
          f"Mean R2: {cv_summary['mean_r2']:.4f}")

    # --------------------------------------------------------
    # Train final model on train+validation. Test remains untouched
    # until the single evaluation below.
    # --------------------------------------------------------
    print("\nTraining final model on train+validation...")
    combined_df = pd.concat([train_df, val_df], ignore_index=True)

    similarity_reference_path = MODEL_DIR / "training_similarity_reference.csv"
    combined_df[SIMILARITY_COLUMNS].to_csv(similarity_reference_path, index=False)
    print(f"Similarity reference saved:\n{similarity_reference_path}")

    X_combined = get_model_features(combined_df)
    y_combined = combined_df[TARGET].astype(float)

    final_model = train_final_model(X_combined, y_combined)

    # --------------------------------------------------------
    # Feature-name schema (for runtime parity check in predict.py)
    # --------------------------------------------------------
    trained_feature_names = list(final_model.feature_names_)

    # --------------------------------------------------------
    # ONE evaluation on the untouched test set
    # --------------------------------------------------------
    X_test = get_model_features(test_df)
    y_test = test_df[TARGET].astype(float)

    test_predictions = final_model.predict(X_test)
    if LOG_TARGET:
        test_predictions = np.expm1(test_predictions)
    test_predictions = np.maximum(test_predictions, 0)

    test_metrics = calculate_metrics(y_test.to_numpy(), test_predictions)

    print("\n" + "=" * 70)
    print("FINAL UNTOUCHED TEST RESULTS")
    print("=" * 70)
    print(f"MAE : Rs. {test_metrics['mae_lkr']:,.0f}")
    print(f"RMSE: Rs. {test_metrics['rmse_lkr']:,.0f}")
    print(f"R²  : {test_metrics['r2']:.4f}")
    print(f"MAPE: {test_metrics['mape_percent']:.2f}%")
    print(f"Within ±5%  : {test_metrics['within_5pct']:.2f}%")
    print(f"Within ±10% : {test_metrics['within_10pct']:.2f}%")
    print(f"Within ±15% : {test_metrics['within_15pct']:.2f}%")
    print(f"Within ±20% : {test_metrics['within_20pct']:.2f}%")
    print(f"Within ±30% : {test_metrics['within_30pct']:.2f}%")

    # --------------------------------------------------------
    # Save model
    # --------------------------------------------------------
    model_path = MODEL_DIR / "vehicle_price_model.cbm"
    final_model.save_model(model_path)
    print(f"\nModel saved:\n{model_path}")

    # --------------------------------------------------------
    # Feature importance
    # --------------------------------------------------------
    feature_importance = pd.DataFrame(
        {"feature": X_combined.columns, "importance": final_model.get_feature_importance()}
    ).sort_values("importance", ascending=False)

    importance_path = MODEL_DIR / "feature_importance.csv"
    feature_importance.to_csv(importance_path, index=False)
    print(f"Feature importance saved:\n{importance_path}")
    print("\nTop features:")
    print(feature_importance.head(15).to_string(index=False))

    # --------------------------------------------------------
    # Test predictions + error analysis (>=50 worst examples)
    # --------------------------------------------------------
    test_results = test_df[[
        "Brand", "Model", "YOM", "Engine (cc)", "Gear", "Fuel Type",
        "Millage(KM)", "Town", "Condition", "Price",
    ]].copy()
    test_results["PredictedPrice"] = test_predictions
    test_results["AbsoluteError"] = np.abs(test_results["Price"] - test_results["PredictedPrice"])
    test_results["AbsoluteErrorLKR"] = test_results["AbsoluteError"] * PRICE_MULTIPLIER
    test_results["PercentageError"] = np.where(
        test_results["Price"] != 0,
        test_results["AbsoluteError"] / test_results["Price"] * 100,
        np.nan,
    )

    reliability_calibration = build_reliability_calibration(combined_df[SIMILARITY_COLUMNS], test_results)
    reliability_path = MODEL_DIR / "reliability_calibration.json"
    with reliability_path.open("w", encoding="utf-8") as f:
        json.dump(reliability_calibration, f, indent=2)
    print(f"Reliability calibration saved:\n{reliability_path}")

    predictions_path = MODEL_DIR / "test_predictions.csv"
    test_results.to_csv(predictions_path, index=False)
    print(f"\nTest predictions saved:\n{predictions_path}")

    error_analysis_path = MODEL_DIR / "error_analysis.csv"
    (
        test_results.sort_values("PercentageError", ascending=False)
        .head(50)
        .to_csv(error_analysis_path, index=False)
    )
    print(f"Error analysis (worst 50) saved:\n{error_analysis_path}")

    # --------------------------------------------------------
    # Residual store for prediction-interval calibration in predict.py
    # (test-set percentage errors -> quantile-based interval widths)
    # --------------------------------------------------------
    residuals_path = MODEL_DIR / "test_residuals.json"
    with open(residuals_path, "w", encoding="utf-8") as f:
        json.dump({
            "percentage_errors": test_results["PercentageError"].dropna().tolist(),
        }, f)
    print(f"Residuals saved for uncertainty calibration:\n{residuals_path}")

    # --------------------------------------------------------
    # Save metadata
    # --------------------------------------------------------
    metadata = {
        "model_type": "CatBoostRegressor",
        "target": TARGET,
        "target_unit": "million_LKR",
        "price_multiplier": PRICE_MULTIPLIER,
        "target_transformation": "log1p" if LOG_TARGET else "none",
        "features": trained_feature_names,
        "categorical_features": CATEGORICAL_MODEL_FEATURES,
        "parameters": BEST_PARAMS,
        "iterations": FINAL_ITERATIONS,
        "cross_validation": cv_summary,
        "validation_metrics": None,  # final model trained on train+val combined; see CV above for held-in stability
        "test_metrics": test_metrics,
        "training_rows": len(combined_df),
        "validation_rows": len(val_df),
        "test_rows": len(test_df),
        "unique_groups_total": int(create_groups(df).nunique()),
        "random_seed": RANDOM_STATE,
        "dataset_sha256": dataset_hash,
        "dataset_path": str(DATA_PATH.name),
        "training_timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "versions": {
            "python": sys.version.split()[0],
            "catboost": catboost.__version__,
            "sklearn": sklearn.__version__,
            "pandas": pd.__version__,
            "numpy": np.__version__,
            "platform": platform.platform(),
        },
        "approach": "Production-aligned core features; deterministic mileage and unavailable optional fields excluded",
        "notes": (
            "V3 uses leakage-safe grouped validation and production-aligned features. The source mileage "
            "is exactly derived from model year, so mileage-derived features are excluded until genuine "
            "odometer data is available. Optional fields not reliably supplied at inference are also excluded. "
            "Statistical price outliers are retained rather than globally percentile-trimmed."
        ),
    }

    metadata_path = MODEL_DIR / "model_metadata.json"
    with open(metadata_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
    print(f"Metadata saved:\n{metadata_path}")

    # --------------------------------------------------------
    # Worst predictions
    # --------------------------------------------------------
    print("\nWorst test predictions:")
    worst = test_results.sort_values("AbsoluteError", ascending=False).head(10)
    print(worst[["Brand", "Model", "YOM", "Price", "PredictedPrice", "AbsoluteErrorLKR"]].to_string(index=False))

    print("\n" + "=" * 70)
    print("TRAINING COMPLETE")
    print("=" * 70)


if __name__ == "__main__":
    main()
