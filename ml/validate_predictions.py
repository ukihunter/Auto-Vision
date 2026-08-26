from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

from predict import predict


# ============================================================
# PATHS
# ============================================================

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "vehicles.csv"


# ============================================================
# SETTINGS
# ============================================================

# Number of random real dataset rows to test.
SAMPLE_SIZE = 100

# Reproducible random sampling.
RANDOM_STATE = 42


# ============================================================
# HELPERS
# ============================================================

def normalize_condition(value: str) -> str:
    """
    Convert dataset condition values to the values expected
    by predict.py.
    """

    value = str(value).strip().upper()

    mapping = {
        "USED": "Good",
        "EXCELLENT": "Excellent",
        "VERY GOOD": "Very Good",
        "GOOD": "Good",
        "FAIR": "Fair",
        "NEEDS REPAIR": "Needs Repair",
    }

    return mapping.get(value, "Good")


def build_prediction_input(row: pd.Series) -> dict:
    """
    Convert a real CSV row into the same input structure
    used by the PredictionPage.
    """

    return {
        "brand": str(row["Brand"]).strip(),
        "model": str(row["Model"]).strip(),
        "year": int(float(row["YOM"])),
        "mileage": float(row["Millage(KM)"]),
        "fuelType": str(row["Fuel Type"]).strip(),
        "transmission": str(row["Gear"]).strip(),
        "engineCapacity": float(row["Engine (cc)"]),
        "condition": normalize_condition(row["Condition"]),
        "town": str(row["Town"]).strip(),
    }


# ============================================================
# MAIN VALIDATION
# ============================================================

def main() -> None:

    print("=" * 70)
    print("AUTO-VISION")
    print("REAL DATA INFERENCE VALIDATION")
    print("=" * 70)

    # --------------------------------------------------------
    # Load dataset
    # --------------------------------------------------------

    if not DATA_PATH.exists():
        print(f"\nERROR: Dataset not found:")
        print(DATA_PATH)
        sys.exit(1)

    print(f"\nLoading:")
    print(DATA_PATH)

    df = pd.read_csv(DATA_PATH)

    print(f"Total dataset rows: {len(df):,}")

    # --------------------------------------------------------
    # Clean rows required for validation
    # --------------------------------------------------------

    required_columns = [
        "Brand",
        "Model",
        "YOM",
        "Engine (cc)",
        "Gear",
        "Fuel Type",
        "Millage(KM)",
        "Town",
        "Condition",
        "Price",
    ]

    missing_columns = [
        column
        for column in required_columns
        if column not in df.columns
    ]

    if missing_columns:
        print("\nERROR: Missing dataset columns:")

        for column in missing_columns:
            print(f"  - {column}")

        sys.exit(1)

    validation_df = df.dropna(
        subset=required_columns
    ).copy()

    # --------------------------------------------------------
    # Convert price
    # --------------------------------------------------------

    validation_df["Price"] = pd.to_numeric(
        validation_df["Price"],
        errors="coerce",
    )

    validation_df = validation_df.dropna(
        subset=["Price"]
    )

    # Price is stored in millions.
    validation_df["ActualPriceLKR"] = (
        validation_df["Price"] * 1_000_000
    )

    print(
        f"Valid rows available: {len(validation_df):,}"
    )

    # --------------------------------------------------------
    # Sample real records
    # --------------------------------------------------------

    sample_size = min(
        SAMPLE_SIZE,
        len(validation_df),
    )

    sample = validation_df.sample(
        n=sample_size,
        random_state=RANDOM_STATE,
    )

    print(
        f"\nTesting {sample_size} real dataset rows..."
    )

    # --------------------------------------------------------
    # Predictions
    # --------------------------------------------------------

    results = []

    failed = 0

    for index, row in sample.iterrows():

        try:
            input_data = build_prediction_input(row)

            result = predict(input_data)

            if not result.get("success"):
                raise RuntimeError(
                    result.get("error", "Prediction failed")
                )

            predicted_price = float(
                result["prediction"]["price"]
            )

            actual_price = float(
                row["ActualPriceLKR"]
            )

            absolute_error = abs(
                actual_price - predicted_price
            )

            if actual_price != 0:
                percentage_error = (
                    absolute_error
                    / actual_price
                ) * 100
            else:
                percentage_error = np.nan

            results.append(
                {
                    "Index": index,
                    "Brand": row["Brand"],
                    "Model": row["Model"],
                    "YOM": int(row["YOM"]),
                    "ActualPrice": actual_price,
                    "PredictedPrice": predicted_price,
                    "AbsoluteError": absolute_error,
                    "PercentageError": percentage_error,
                }
            )

        except Exception as error:
            failed += 1

            print(
                f"\nPrediction failed for row {index}:"
            )
            print(error)

    # --------------------------------------------------------
    # Check results
    # --------------------------------------------------------

    if not results:
        print(
            "\nERROR: No predictions were successfully generated."
        )
        sys.exit(1)

    results_df = pd.DataFrame(results)

    # --------------------------------------------------------
    # Metrics
    # --------------------------------------------------------

    actual = results_df["ActualPrice"].to_numpy()
    predicted = results_df["PredictedPrice"].to_numpy()

    errors = predicted - actual

    mae = np.mean(
        np.abs(errors)
    )

    rmse = np.sqrt(
        np.mean(errors ** 2)
    )

    mape = np.mean(
        np.abs(errors / actual)
    ) * 100

    # --------------------------------------------------------
    # Accuracy bands
    # --------------------------------------------------------

    percentage_errors = (
        np.abs(errors / actual) * 100
    )

    within_10 = np.mean(
        percentage_errors <= 10
    ) * 100

    within_20 = np.mean(
        percentage_errors <= 20
    ) * 100

    within_30 = np.mean(
        percentage_errors <= 30
    ) * 100

    # --------------------------------------------------------
    # Output
    # --------------------------------------------------------

    print("\n")
    print("=" * 70)
    print("INFERENCE VALIDATION RESULTS")
    print("=" * 70)

    print(
        f"\nSuccessfully predicted : {len(results_df):,}"
    )

    print(
        f"Failed predictions     : {failed:,}"
    )

    print("\nMetrics:")

    print(
        f"  MAE  : Rs. {mae:,.0f}"
    )

    print(
        f"  RMSE : Rs. {rmse:,.0f}"
    )

    print(
        f"  MAPE : {mape:.2f}%"
    )

    print("\nPrediction accuracy bands:")

    print(
        f"  Within ±10% : {within_10:.2f}%"
    )

    print(
        f"  Within ±20% : {within_20:.2f}%"
    )

    print(
        f"  Within ±30% : {within_30:.2f}%"
    )

    # --------------------------------------------------------
    # Worst predictions
    # --------------------------------------------------------

    print("\n")
    print("=" * 70)
    print("WORST PREDICTIONS")
    print("=" * 70)

    worst = (
        results_df
        .sort_values(
            "PercentageError",
            ascending=False,
        )
        .head(10)
    )

    for _, row in worst.iterrows():

        print(
            f"\n{row['Brand']} {row['Model']} "
            f"({row['YOM']})"
        )

        print(
            f"  Actual    : Rs. "
            f"{row['ActualPrice']:,.0f}"
        )

        print(
            f"  Predicted : Rs. "
            f"{row['PredictedPrice']:,.0f}"
        )

        print(
            f"  Error     : "
            f"{row['PercentageError']:.2f}%"
        )

    # --------------------------------------------------------
    # Best predictions
    # --------------------------------------------------------

    print("\n")
    print("=" * 70)
    print("BEST PREDICTIONS")
    print("=" * 70)

    best = (
        results_df
        .sort_values(
            "PercentageError",
            ascending=True,
        )
        .head(10)
    )

    for _, row in best.iterrows():

        print(
            f"\n{row['Brand']} {row['Model']} "
            f"({row['YOM']})"
        )

        print(
            f"  Actual    : Rs. "
            f"{row['ActualPrice']:,.0f}"
        )

        print(
            f"  Predicted : Rs. "
            f"{row['PredictedPrice']:,.0f}"
        )

        print(
            f"  Error     : "
            f"{row['PercentageError']:.2f}%"
        )

    # --------------------------------------------------------
    # Save validation results
    # --------------------------------------------------------

    output_path = (
        BASE_DIR
        / "models"
        / "inference_validation.csv"
    )

    results_df.to_csv(
        output_path,
        index=False,
    )

    print("\n")
    print("=" * 70)
    print("VALIDATION COMPLETE")
    print("=" * 70)

    print(
        f"\nDetailed results saved to:"
    )

    print(output_path)


if __name__ == "__main__":
    main()