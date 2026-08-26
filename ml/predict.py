from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from catboost import CatBoostRegressor


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

MODEL_DIR = BASE_DIR / "models"

MODEL_PATH = MODEL_DIR / "vehicle_price_model.cbm"
METADATA_PATH = MODEL_DIR / "model_metadata.json"
RELIABILITY_PATH = MODEL_DIR / "reliability_calibration.json"
TRAINING_DATA_PATH = BASE_DIR / "data" / "vehicles.csv"


# ============================================================
# CONSTANTS
# ============================================================

PRICE_MULTIPLIER = 1_000_000

CURRENT_YEAR = pd.Timestamp.now().year

REQUIRED_FIELDS = [
    "brand",
    "model",
    "year",
    "mileage",
    "fuelType",
    "transmission",
    "engineCapacity",
    "condition",
]

# --------------------------------------------------------------
# IMPORTANT: the training dataset's "Date" column (listing date)
# only spans 2024-12-03 .. 2025-02-05. Using the real "today" date
# at inference time (e.g. 2026) pushes ListingYear/ListingMonth/
# ListingQuarter and, downstream, VehicleAge far outside anything
# the model was trained on -- CatBoost then extrapolates unreliably.
#
# This was root-caused as one of the two causes of the anomalous
# Audi A1 prediction (~134.5M vs ~98.5M for an exact spec match in
# the training data). We pin the "listing date" used for feature
# engineering to the training data's own median listing date so
# every live prediction stays inside the training distribution.
# This is deliberately NOT "today" and should be revisited if/when
# the model is retrained on more recent listings.
# --------------------------------------------------------------
REFERENCE_LISTING_DATE = pd.Timestamp("2025-01-18")


# ============================================================
# EXACT MODEL FEATURE ORDER (must match train_v2.py MODEL_FEATURES)
# ============================================================

MODEL_FEATURES = [
    "Brand",
    "Model",
    "YOM",
    "Engine (cc)",
    "Gear",
    "Fuel Type",
    "Millage(KM)",
    "Town",
    "Leasing",
    "Condition",
    "AIR CONDITION",
    "POWER STEERING",
    "POWER MIRROR",
    "POWER WINDOW",
    "VehicleAge",
    "MileagePerYear",
    "ListingYear",
    "ListingMonth",
    "ListingQuarter",
    "EngineSizeCategory",
    "MileageCategory",
    "BrandModel",
    "VehicleVariant",
]


CATEGORICAL_FEATURES = [
    "Brand",
    "Model",
    "Gear",
    "Fuel Type",
    "Town",
    "Leasing",
    "Condition",
    "AIR CONDITION",
    "POWER STEERING",
    "POWER MIRROR",   # FIX: was "POWER_MIRROR" (underscore) previously.
                       # train_v2.py / the .cbm model use "POWER MIRROR"
                       # (space) throughout. The mismatched name meant
                       # this list never matched the trained categorical
                       # feature set, silently breaking the parity this
                       # constant was supposed to guarantee.
    "POWER WINDOW",
    "EngineSizeCategory",
    "MileageCategory",
    "BrandModel",
    "VehicleVariant",
]


# ============================================================
# MODEL LOADING
# ============================================================

def load_model() -> CatBoostRegressor:
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model not found:\n{MODEL_PATH}\n\n"
            "Run train_v2.py first."
        )

    model = CatBoostRegressor()
    model.load_model(str(MODEL_PATH))

    return model


def load_metadata() -> dict[str, Any]:
    if not METADATA_PATH.exists():
        return {}

    try:
        with METADATA_PATH.open("r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return {}


def load_reliability_calibration() -> dict[str, Any]:
    if not RELIABILITY_PATH.exists():
        return {}

    try:
        with RELIABILITY_PATH.open("r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return {}


_TRAINING_GROUP_COUNTS_CACHE: dict[tuple[str, str], int] | None = None


def load_training_group_counts() -> dict[tuple[str, str], int]:
    """
    Brand+Model record counts from the training data, used to decide
    how much to trust a given prediction (see Section 11 / rare
    vehicle handling). Cached in-process since predict() may be
    called many times (e.g. from validate.py).
    """
    global _TRAINING_GROUP_COUNTS_CACHE

    if _TRAINING_GROUP_COUNTS_CACHE is not None:
        return _TRAINING_GROUP_COUNTS_CACHE

    if not TRAINING_DATA_PATH.exists():
        _TRAINING_GROUP_COUNTS_CACHE = {}
        return _TRAINING_GROUP_COUNTS_CACHE

    try:
        df = pd.read_csv(TRAINING_DATA_PATH)
        df["Brand"] = df["Brand"].astype(str).str.strip().str.upper()
        df["Model"] = df["Model"].astype(str).str.strip().str.upper()
        counts = df.groupby(["Brand", "Model"]).size().to_dict()
        _TRAINING_GROUP_COUNTS_CACHE = {
            (str(b).upper(), str(m).upper()): int(c) for (b, m), c in counts.items()
        }
    except Exception:
        _TRAINING_GROUP_COUNTS_CACHE = {}

    return _TRAINING_GROUP_COUNTS_CACHE


# ============================================================
# INPUT VALIDATION
# ============================================================

def validate_input(data: dict[str, Any]) -> None:
    missing = [
        field
        for field in REQUIRED_FIELDS
        if field not in data
        or data[field] is None
        or str(data[field]).strip() == ""
    ]

    if missing:
        raise ValueError(
            "Missing required fields: " + ", ".join(missing)
        )

    try:
        year = int(data["year"])
    except (TypeError, ValueError):
        raise ValueError("year must be a valid integer")

    try:
        mileage = float(data["mileage"])
    except (TypeError, ValueError):
        raise ValueError("mileage must be a valid number")

    try:
        engine_capacity = float(data["engineCapacity"])
    except (TypeError, ValueError):
        raise ValueError("engineCapacity must be a valid number")

    if year < 1950 or year > CURRENT_YEAR:
        raise ValueError(f"year must be between 1950 and {CURRENT_YEAR}")

    if mileage < 0:
        raise ValueError("mileage cannot be negative")

    if mileage > 2_000_000:
        raise ValueError("mileage cannot exceed 2,000,000 KM")

    if engine_capacity < 300:
        raise ValueError("engineCapacity must be at least 300 cc")

    if engine_capacity > 20_000:
        raise ValueError("engineCapacity cannot exceed 20,000 cc")


# ============================================================
# NORMALIZATION
# ============================================================

def normalize_category(value: Any) -> str:
    value = str(value).strip()

    if value in {"", "nan", "None", "N/A", "NA", "-"}:
        return "Unknown"

    return value


# ============================================================
# EXACT TRAINING FEATURE ENGINEERING
#
# This mirrors build_features() in train_v2.py feature-by-feature.
# Any change to train_v2.py's build_features() must be mirrored here.
# ============================================================

def build_features(data: dict[str, Any]) -> pd.DataFrame:

    brand = normalize_category(str(data["brand"]).upper())
    model_name = normalize_category(str(data["model"]).upper())
    year = int(data["year"])
    mileage = float(data["mileage"])
    engine_capacity = float(data["engineCapacity"])
    fuel_type = normalize_category(data["fuelType"])
    transmission = normalize_category(data["transmission"])
    condition = normalize_category(data["condition"])
    town = normalize_category(data.get("town", "Colombo"))

    # --------------------------------------------------------
    # Listing date
    #
    # Pinned to REFERENCE_LISTING_DATE (see comment above) rather
    # than "today", to stay inside the training distribution.
    # --------------------------------------------------------

    listing_year = REFERENCE_LISTING_DATE.year
    listing_month = REFERENCE_LISTING_DATE.month
    listing_quarter = REFERENCE_LISTING_DATE.quarter

    # --------------------------------------------------------
    # Vehicle age -- EXACTLY mirrors train_v2.py
    # --------------------------------------------------------

    vehicle_age = max(0, listing_year - year)
    vehicle_age = min(vehicle_age, 100)

    # --------------------------------------------------------
    # Mileage per year -- EXACTLY mirrors train_v2.py
    # --------------------------------------------------------

    mileage_per_year = mileage / max(vehicle_age, 1)
    mileage_per_year = min(max(mileage_per_year, 0), 1_000_000)

    # --------------------------------------------------------
    # Engine size category -- EXACTLY mirrors pd.cut() bins
    # --------------------------------------------------------

    if engine_capacity <= 1000:
        engine_size_category = "0-1000"
    elif engine_capacity <= 1300:
        engine_size_category = "1001-1300"
    elif engine_capacity <= 1500:
        engine_size_category = "1301-1500"
    elif engine_capacity <= 1800:
        engine_size_category = "1501-1800"
    elif engine_capacity <= 2000:
        engine_size_category = "1801-2000"
    elif engine_capacity <= 2500:
        engine_size_category = "2001-2500"
    elif engine_capacity <= 3000:
        engine_size_category = "2501-3000"
    elif engine_capacity <= 4000:
        engine_size_category = "3001-4000"
    else:
        engine_size_category = "4000+"

    # --------------------------------------------------------
    # Mileage category -- EXACTLY mirrors pd.cut() bins
    # --------------------------------------------------------

    if mileage <= 25_000:
        mileage_category = "0-25k"
    elif mileage <= 50_000:
        mileage_category = "25k-50k"
    elif mileage <= 75_000:
        mileage_category = "50k-75k"
    elif mileage <= 100_000:
        mileage_category = "75k-100k"
    elif mileage <= 150_000:
        mileage_category = "100k-150k"
    elif mileage <= 200_000:
        mileage_category = "150k-200k"
    else:
        mileage_category = "200k+"

    brand_model = f"{brand}_{model_name}"
    vehicle_variant = f"{brand}_{model_name}_{year}"

    row = {
        "Brand": brand,
        "Model": model_name,
        "YOM": year,
        "Engine (cc)": engine_capacity,
        "Gear": transmission,
        "Fuel Type": fuel_type,
        "Millage(KM)": mileage,
        "Town": town,

        # Not collected by the current prediction API; default to
        # "Unknown" unless the caller supplies them explicitly (CLI
        # exposes these as optional flags -- see main()).
        "Leasing": normalize_category(data.get("leasing", "Unknown")),
        "Condition": condition,
        "AIR CONDITION": normalize_category(data.get("airCondition", "Unknown")),
        "POWER STEERING": normalize_category(data.get("powerSteering", "Unknown")),
        "POWER MIRROR": normalize_category(data.get("powerMirror", "Unknown")),
        "POWER WINDOW": normalize_category(data.get("powerWindow", "Unknown")),

        "VehicleAge": vehicle_age,
        "MileagePerYear": mileage_per_year,
        "ListingYear": listing_year,
        "ListingMonth": listing_month,
        "ListingQuarter": listing_quarter,
        "EngineSizeCategory": engine_size_category,
        "MileageCategory": mileage_category,
        "BrandModel": brand_model,
        "VehicleVariant": vehicle_variant,
    }

    features = pd.DataFrame([row], columns=MODEL_FEATURES)

    return features


# ============================================================
# FEATURE / SCHEMA ALIGNMENT
#
# Fails LOUDLY (raises) rather than silently producing a
# potentially-incorrect prediction if the model's stored feature
# names don't match what this file builds.
# ============================================================

def align_features(model: CatBoostRegressor, features: pd.DataFrame) -> pd.DataFrame:

    model_features = model.feature_names_

    if not model_features:
        raise RuntimeError("The trained model does not contain feature names.")

    model_feature_set = list(model_features)
    built_feature_set = list(features.columns)

    if model_feature_set != MODEL_FEATURES:
        raise RuntimeError(
            "TRAINING/INFERENCE FEATURE SCHEMA MISMATCH.\n\n"
            "The model's stored feature order/names do not match this file's "
            "MODEL_FEATURES constant. Refusing to predict rather than risk a "
            "silently-wrong result.\n\n"
            f"Model features   : {model_feature_set}\n"
            f"predict.py schema: {MODEL_FEATURES}"
        )

    missing = [f for f in model_features if f not in built_feature_set]
    if missing:
        raise RuntimeError(
            "Prediction feature mismatch.\n\nMissing features:\n"
            + "\n".join(f"  - {f}" for f in missing)
        )

    model_cat_features = set(model.get_cat_feature_indices())
    built_cat_indices = {MODEL_FEATURES.index(c) for c in CATEGORICAL_FEATURES if c in MODEL_FEATURES}
    if model_cat_features != built_cat_indices:
        raise RuntimeError(
            "TRAINING/INFERENCE CATEGORICAL FEATURE MISMATCH.\n\n"
            f"Model categorical feature indices: {sorted(model_cat_features)}\n"
            f"predict.py categorical indices   : {sorted(built_cat_indices)}"
        )

    return features[model_features].copy()


# ============================================================
# TARGET TRANSFORMATION
# ============================================================

def inverse_target(prediction: float, metadata: dict[str, Any]) -> float:

    # train_v2.py writes "target_transformation": "log1p" | "none".
    # Older metadata (from the original train.py) used a boolean
    # "log_target" key -- support both for backward compatibility.
    transformation = metadata.get("target_transformation")
    if transformation is not None:
        log_target = transformation == "log1p"
    else:
        log_target = bool(metadata.get("log_target", False))

    if log_target:
        prediction = float(np.expm1(prediction))

    return max(0.0, prediction)


# ============================================================
# METADATA METRICS
# ============================================================

def get_test_metrics(metadata: dict[str, Any]) -> dict[str, float]:

    metrics = metadata.get("metrics", {})
    test_metrics = metrics.get("test", metadata.get("test_metrics", {}))

    return {
        "mape": float(test_metrics.get("mape_percent", 0.0)),
        "r2": float(test_metrics.get("r2", 0.0)),
        "mae": float(test_metrics.get("mae_lkr", 0.0)),
        "rmse": float(test_metrics.get("rmse_lkr", 0.0)),
    }


# ============================================================
# RARITY-AWARE RELIABILITY / PREDICTION INTERVAL
#
# Section 15 of the spec: "100 - MAPE" is NOT a calibrated
# probability and must not be presented as one. Instead we:
#
#   1. Look up how many training records share this vehicle's
#      Brand+Model (a direct proxy for "has the model actually
#      seen enough of this vehicle to be trustworthy").
#   2. Use the ACTUAL observed test-set percentage-error
#      distribution for vehicles in that same rarity bucket
#      (models/reliability_calibration.json, built once from
#      models/test_predictions.csv in train_v2.py) to set the
#      lower/upper bound and a plain-language reliability label.
#
# This directly distinguishes "how good is the model overall"
# (global test MAPE/R2) from "how much should I trust THIS
# specific prediction" (rarity-conditioned residuals).
# ============================================================

_RELIABILITY_BUCKETS = [
    (3, "rare_1_3", "Low", "Fewer than 4 similar vehicles in the training data. Treat this estimate as a rough starting point only."),
    (10, "low_4_10", "Below Average", "Only a handful of similar vehicles in the training data."),
    (30, "moderate_11_30", "Moderate", "A moderate number of similar vehicles in the training data."),
    (100, "good_31_100", "Good", "A good number of similar vehicles in the training data."),
    (float("inf"), "high_100plus", "High", "Many similar vehicles in the training data; this is one of the model's strong areas."),
]


def get_reliability_bucket(brand: str, model_name: str) -> tuple[str, str, str, int]:
    counts = load_training_group_counts()
    n = counts.get((brand.upper(), model_name.upper()), 0)

    for upper_bound, bucket_key, label, description in _RELIABILITY_BUCKETS:
        if n <= upper_bound:
            return bucket_key, label, description, n

    return _RELIABILITY_BUCKETS[-1][1], _RELIABILITY_BUCKETS[-1][2], _RELIABILITY_BUCKETS[-1][3], n


def calculate_price_range(
    predicted_millions: float,
    brand: str,
    model_name: str,
    metadata: dict[str, Any],
    reliability_calibration: dict[str, Any],
) -> dict[str, Any]:
    """
    Returns a dict with lower/upper bounds (in millions) plus a
    plain reliability label, based on the OBSERVED test-set
    percentage-error distribution for vehicles as rare/common as
    this one -- not the model-wide MAPE, and not a probability.
    """

    bucket_key, label, description, n_similar = get_reliability_bucket(brand, model_name)

    buckets = reliability_calibration.get("buckets", {})
    bucket_stats = buckets.get(bucket_key)

    if bucket_stats and "p80_pct_error" in bucket_stats:
        # Use the P80 observed absolute percentage error in this
        # rarity bucket as a defensible (if approximate, and NOT a
        # true statistical prediction interval) uncertainty band:
        # roughly, in this bucket, 80% of historical test predictions
        # fell within this percentage of the true price.
        uncertainty_pct = bucket_stats["p80_pct_error"] / 100.0
        interval_source = "observed_test_residuals_by_rarity_bucket"
    else:
        # Fallback: overall test MAPE, if bucket calibration is
        # unavailable for some reason.
        test_metrics = get_test_metrics(metadata)
        uncertainty_pct = test_metrics["mape"] / 100.0
        interval_source = "overall_test_mape_fallback"

    lower = max(0.0, predicted_millions * (1.0 - uncertainty_pct))
    upper = predicted_millions * (1.0 + uncertainty_pct)

    return {
        "lower_millions": lower,
        "upper_millions": upper,
        "reliability_label": label,
        "reliability_description": description,
        "similar_vehicles_in_training_data": n_similar,
        "interval_basis": interval_source,
        "interval_half_width_percent": round(uncertainty_pct * 100, 2),
    }


# ============================================================
# PREDICTION
# ============================================================

def predict(data: dict[str, Any]) -> dict[str, Any]:

    validate_input(data)

    model = load_model()
    metadata = load_metadata()
    reliability_calibration = load_reliability_calibration()

    features = build_features(data)
    features = align_features(model, features)

    raw_prediction = model.predict(features, thread_count=1, verbose=False)
    raw_prediction = float(raw_prediction[0])

    predicted_millions = inverse_target(raw_prediction, metadata)

    brand_norm = normalize_category(str(data["brand"]).upper())
    model_norm = normalize_category(str(data["model"]).upper())

    price_range = calculate_price_range(
        predicted_millions, brand_norm, model_norm, metadata, reliability_calibration
    )

    predicted_lkr = predicted_millions * PRICE_MULTIPLIER
    min_lkr = price_range["lower_millions"] * PRICE_MULTIPLIER
    max_lkr = price_range["upper_millions"] * PRICE_MULTIPLIER

    test_metrics = get_test_metrics(metadata)

    return {
        "success": True,

        "prediction": {
            "price": round(predicted_lkr),
            "priceMillions": round(predicted_millions, 2),

            "minPrice": round(min_lkr),
            "maxPrice": round(max_lkr),
            "minPriceMillions": round(price_range["lower_millions"], 2),
            "maxPriceMillions": round(price_range["upper_millions"], 2),

            # Plain-language reliability, NOT a calibrated probability.
            # Distinct from overall model performance (see "model" below).
            "reliability": price_range["reliability_label"],
            "reliabilityNote": price_range["reliability_description"],
            "similarVehiclesInTrainingData": price_range["similar_vehicles_in_training_data"],
            "intervalBasis": price_range["interval_basis"],
            "intervalHalfWidthPercent": price_range["interval_half_width_percent"],
        },

        "vehicle": {
            "brand": data["brand"],
            "model": data["model"],
            "year": int(data["year"]),
            "mileage": float(data["mileage"]),
            "fuelType": data["fuelType"],
            "transmission": data["transmission"],
            "engineCapacity": float(data["engineCapacity"]),
            "condition": data["condition"],
        },

        "model": {
            "name": "Auto-Vision Vehicle Price Model",
            "type": "CatBoostRegressor",
            # Overall, dataset-wide performance -- NOT a per-prediction
            # confidence figure. Use "reliability" above for that.
            "testMAPE": test_metrics["mape"],
            "testR2": test_metrics["r2"],
        },
    }


# ============================================================
# CLI
# ============================================================

def main() -> None:

    parser = argparse.ArgumentParser(description="Auto-Vision vehicle price prediction")

    parser.add_argument("--brand", required=True)
    parser.add_argument("--model", required=True)
    parser.add_argument("--year", required=True, type=int)
    parser.add_argument("--mileage", required=True, type=float)
    parser.add_argument("--fuel", required=True)
    parser.add_argument("--transmission", required=True)
    parser.add_argument("--engine", required=True, type=float)
    parser.add_argument("--condition", required=True)
    parser.add_argument("--town", default="Colombo")

    parser.add_argument("--leasing", default="Unknown")
    parser.add_argument("--air-condition", default="Unknown")
    parser.add_argument("--power-steering", default="Unknown")
    parser.add_argument("--power-mirror", default="Unknown")
    parser.add_argument("--power-window", default="Unknown")

    args = parser.parse_args()

    data = {
        "brand": args.brand,
        "model": args.model,
        "year": args.year,
        "mileage": args.mileage,
        "fuelType": args.fuel,
        "transmission": args.transmission,
        "engineCapacity": args.engine,
        "condition": args.condition,
        "town": args.town,
        "leasing": args.leasing,
        "airCondition": args.air_condition,
        "powerSteering": args.power_steering,
        "powerMirror": args.power_mirror,
        "powerWindow": args.power_window,
    }

    try:
        result = predict(data)
        print(json.dumps(result, indent=2, ensure_ascii=False))

    except Exception as error:
        print(
            json.dumps({"success": False, "error": str(error)}, indent=2),
            file=sys.stderr,
        )
        sys.exit(1)


if __name__ == "__main__":
    main()
