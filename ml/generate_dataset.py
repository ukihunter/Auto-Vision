from __future__ import annotations

import hashlib
import math
import random
import sys
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd


# =============================================================================
# AUTO-VISION
# PRODUCTION VEHICLE DATASET AUGMENTATION
#
# Purpose:
#   Expand the existing real dataset from 8,268 -> 10,000 rows.
#
# Important:
#   This script DOES NOT fabricate arbitrary vehicle combinations.
#   Synthetic rows are generated from real observed vehicle configurations
#   and conservative perturbations.
#
# =============================================================================


# =============================================================================
# CONFIGURATION
# =============================================================================

BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = BASE_DIR / "data" / "vehicles_cleaned.csv"
OUTPUT_FILE = BASE_DIR / "data" / "vehicles_10000.csv"

TARGET_ROWS = 10_000
RANDOM_SEED = 42

REQUIRED_BRANDS = [
    "Toyota",
    "Honda",
    "Nissan",
    "Suzuki",
    "BMW",
    "Mercedes-Benz",
    "Audi",
    "Mazda",
    "Mitsubishi",
    "Hyundai",
]

# Maximum allowed synthetic values.
#
# These are intentionally broad enough for normal passenger vehicles while
# preventing obvious corrupt values from entering the generated dataset.
MIN_YEAR = 1980
MAX_YEAR = 2026

MIN_MILEAGE = 0
MAX_MILEAGE = 1_000_000

MIN_ENGINE_CC = 300
MAX_ENGINE_CC = 10_000

MIN_PRICE_MILLIONS = 0.05
MAX_PRICE_MILLIONS = 1_000.0

# Synthetic rows should not dominate the training data.
MAX_SYNTHETIC_FRACTION = 0.25


# =============================================================================
# RANDOM GENERATORS
# =============================================================================

random.seed(RANDOM_SEED)
np.random.seed(RANDOM_SEED)

rng = np.random.default_rng(RANDOM_SEED)


# =============================================================================
# COLUMN DEFINITIONS
# =============================================================================

COLUMN_ALIASES = {
    "brand": ["Brand", "brand"],
    "model": ["Model", "model"],
    "year": ["YOM", "Year", "year", "Manufacturing Year"],
    "engine": ["Engine (cc)", "Engine", "EngineCC", "engineCapacity"],
    "mileage": ["Millage(KM)", "Mileage(KM)", "Mileage", "mileage"],
    "fuel": ["Fuel Type", "Fuel", "fuelType"],
    "gear": ["Gear", "Transmission", "transmission"],
    "condition": ["Condition", "condition"],
    "price": ["Price", "price"],
}


# =============================================================================
# LOGGING
# =============================================================================

def banner(title: str) -> None:
    print()
    print("=" * 78)
    print(title)
    print("=" * 78)


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()

    with path.open("rb") as f:
        while True:
            chunk = f.read(1024 * 1024)

            if not chunk:
                break

            h.update(chunk)

    return h.hexdigest()


def fail(message: str) -> None:
    print()
    print("=" * 78)
    print("FATAL ERROR")
    print("=" * 78)
    print(message)
    sys.exit(1)


# =============================================================================
# COLUMN HELPERS
# =============================================================================

def find_column(df: pd.DataFrame, logical_name: str) -> str:
    candidates = COLUMN_ALIASES[logical_name]

    normalized = {
        str(column).strip().lower(): column
        for column in df.columns
    }

    for candidate in candidates:
        key = candidate.strip().lower()

        if key in normalized:
            return normalized[key]

    raise ValueError(
        f"Required column '{logical_name}' not found. "
        f"Available columns: {list(df.columns)}"
    )


def resolve_columns(df: pd.DataFrame) -> dict[str, str]:
    resolved: dict[str, str] = {}

    for logical_name in COLUMN_ALIASES:
        resolved[logical_name] = find_column(df, logical_name)

    return resolved


# =============================================================================
# NORMALIZATION
# =============================================================================

def normalize_brand(value: Any) -> str:
    if pd.isna(value):
        return ""

    return str(value).strip().upper()


def normalize_text(value: Any) -> str:
    if pd.isna(value):
        return ""

    return str(value).strip()


def clean_numeric_series(
    df: pd.DataFrame,
    column: str,
) -> pd.Series:
    return pd.to_numeric(
        df[column],
        errors="coerce",
    )


def clean_source_dataset(
    df: pd.DataFrame,
    columns: dict[str, str],
) -> pd.DataFrame:

    result = df.copy()

    # -------------------------------------------------------------------------
    # Text
    # -------------------------------------------------------------------------

    result[columns["brand"]] = (
        result[columns["brand"]]
        .astype(str)
        .str.strip()
    )

    result[columns["model"]] = (
        result[columns["model"]]
        .astype(str)
        .str.strip()
    )

    result[columns["fuel"]] = (
        result[columns["fuel"]]
        .astype(str)
        .str.strip()
    )

    result[columns["gear"]] = (
        result[columns["gear"]]
        .astype(str)
        .str.strip()
    )

    result[columns["condition"]] = (
        result[columns["condition"]]
        .astype(str)
        .str.strip()
    )

    # -------------------------------------------------------------------------
    # Numeric
    # -------------------------------------------------------------------------

    numeric_columns = [
        columns["year"],
        columns["engine"],
        columns["mileage"],
        columns["price"],
    ]

    for column in numeric_columns:
        result[column] = pd.to_numeric(
            result[column],
            errors="coerce",
        )

    # -------------------------------------------------------------------------
    # Remove completely unusable rows.
    # -------------------------------------------------------------------------

    result = result.dropna(
        subset=[
            columns["brand"],
            columns["model"],
            columns["year"],
            columns["engine"],
            columns["mileage"],
            columns["price"],
        ]
    )

    # -------------------------------------------------------------------------
    # Remove obviously corrupt source rows.
    #
    # We are deliberately conservative here.
    # -------------------------------------------------------------------------

    result = result[
        result[columns["year"]].between(
            MIN_YEAR,
            MAX_YEAR,
        )
    ]

    result = result[
        result[columns["engine"]].between(
            MIN_ENGINE_CC,
            MAX_ENGINE_CC,
        )
    ]

    result = result[
        result[columns["mileage"]].between(
            MIN_MILEAGE,
            MAX_MILEAGE,
        )
    ]

    result = result[
        result[columns["price"]].between(
            MIN_PRICE_MILLIONS,
            MAX_PRICE_MILLIONS,
        )
    ]

    result = result.reset_index(drop=True)

    return result


# =============================================================================
# SOURCE VALIDATION
# =============================================================================

def validate_source(
    df: pd.DataFrame,
    columns: dict[str, str],
) -> None:

    banner("VALIDATING SOURCE DATASET")

    print(f"Source rows: {len(df):,}")

    required = [
        columns["brand"],
        columns["model"],
        columns["year"],
        columns["engine"],
        columns["mileage"],
        columns["fuel"],
        columns["gear"],
        columns["condition"],
        columns["price"],
    ]

    missing = [
        column
        for column in required
        if column not in df.columns
    ]

    if missing:
        fail(
            "Missing required columns:\n"
            + "\n".join(f"  - {column}" for column in missing)
        )

    duplicates = int(df.duplicated().sum())

    print(f"Exact duplicates removed: {duplicates}")

    if duplicates:
        df.drop_duplicates(inplace=True)

    # -------------------------------------------------------------------------
    # Numeric validation
    # -------------------------------------------------------------------------

    numeric_checks = {
        "year": (
            df[columns["year"]],
            MIN_YEAR,
            MAX_YEAR,
        ),
        "engine": (
            df[columns["engine"]],
            MIN_ENGINE_CC,
            MAX_ENGINE_CC,
        ),
        "mileage": (
            df[columns["mileage"]],
            MIN_MILEAGE,
            MAX_MILEAGE,
        ),
        "price": (
            df[columns["price"]],
            MIN_PRICE_MILLIONS,
            MAX_PRICE_MILLIONS,
        ),
    }

    for name, (series, lower, upper) in numeric_checks.items():

        if series.isna().any():
            fail(f"Source dataset contains invalid {name} values.")

        if not series.between(lower, upper).all():
            invalid = series[
                ~series.between(lower, upper)
            ].head(10)

            print(
                f"\nInvalid {name} examples:\n"
                f"{invalid.to_string(index=False)}"
            )

            fail(
                f"Source dataset contains invalid {name} values."
            )

    print(f"Rows after validation:  {len(df):,}")


# =============================================================================
# BRAND VALIDATION
# =============================================================================

def validate_required_brands(
    df: pd.DataFrame,
    columns: dict[str, str],
) -> None:

    banner("CHECKING REQUIRED BRANDS")

    brand_series = (
        df[columns["brand"]]
        .astype(str)
        .str.strip()
        .str.upper()
    )

    print("Required brands:")

    missing_brands: list[str] = []

    for brand in REQUIRED_BRANDS:

        normalized = brand.upper()

        count = int(
            (brand_series == normalized).sum()
        )

        if count > 0:
            print(
                f"  [OK]      {normalized:<18} {count:,}"
            )
        else:
            print(
                f"  [MISSING] {normalized:<18} 0"
            )

            missing_brands.append(normalized)

    if missing_brands:
        fail(
            "Required brands are missing from the source dataset:\n"
            + "\n".join(
                f"  - {brand}"
                for brand in missing_brands
            )
        )

    other_brands = sorted(
        set(brand_series.unique())
        - {
            brand.upper()
            for brand in REQUIRED_BRANDS
        }
        - {""}
    )

    print()
    print(
        f"Other brands found in source dataset: "
        f"{len(other_brands)}"
    )

    for brand in other_brands:
        print(f"  - {brand}")

    print()
    print("All required brands are present.")


# =============================================================================
# VEHICLE CONFIGURATION KEY
# =============================================================================

def configuration_key(
    row: pd.Series,
    columns: dict[str, str],
) -> str:

    values = [
        normalize_brand(row[columns["brand"]]),
        normalize_text(row[columns["model"]]).upper(),
        str(int(round(float(row[columns["year"]])))),
        str(int(round(float(row[columns["engine"]])))),
        normalize_text(row[columns["fuel"]]).upper(),
        normalize_text(row[columns["gear"]]).upper(),
        normalize_text(row[columns["condition"]]).upper(),
    ]

    return "|".join(values)


# =============================================================================
# GROUP STATISTICS
# =============================================================================

def build_group_statistics(
    df: pd.DataFrame,
    columns: dict[str, str],
) -> dict[str, dict[str, float]]:

    stats: dict[str, dict[str, float]] = {}

    grouped = df.groupby(
        [
            columns["brand"],
            columns["model"],
        ],
        dropna=False,
    )

    for (brand, model), group in grouped:

        key = (
            f"{normalize_brand(brand)}|"
            f"{normalize_text(model).upper()}"
        )

        prices = pd.to_numeric(
            group[columns["price"]],
            errors="coerce",
        ).dropna()

        years = pd.to_numeric(
            group[columns["year"]],
            errors="coerce",
        ).dropna()

        mileage = pd.to_numeric(
            group[columns["mileage"]],
            errors="coerce",
        ).dropna()

        if len(prices) == 0:
            continue

        stats[key] = {
            "price_median": float(prices.median()),
            "price_mean": float(prices.mean()),
            "price_std": float(
                prices.std(ddof=0)
                if len(prices) > 1
                else 0.0
            ),
            "year_median": float(years.median())
            if len(years)
            else 2015.0,
            "mileage_median": float(mileage.median())
            if len(mileage)
            else 100_000.0,
            "count": float(len(group)),
        }

    return stats


# =============================================================================
# SAFE ROUNDING
# =============================================================================

def safe_int(value: float) -> int:
    if not math.isfinite(value):
        return 0

    return int(round(value))


# =============================================================================
# SYNTHETIC YEAR
# =============================================================================

def generate_year(
    source_year: float,
) -> int:

    source_year = safe_int(source_year)

    # Very small perturbation around observed year.
    #
    # We mostly preserve the original year because manufacturing year is a
    # discrete categorical-like feature with strong price influence.
    roll = rng.random()

    if roll < 0.70:
        offset = 0
    elif roll < 0.90:
        offset = int(
            rng.choice([-1, 1])
        )
    else:
        offset = int(
            rng.choice([-2, -1, 1, 2])
        )

    year = source_year + offset

    return int(
        np.clip(
            year,
            MIN_YEAR,
            MAX_YEAR,
        )
    )


# =============================================================================
# SYNTHETIC MILEAGE
# =============================================================================

def generate_mileage(
    source_mileage: float,
    source_year: float,
    new_year: int,
) -> int:

    mileage = max(
        0.0,
        float(source_mileage),
    )

    age_difference = new_year - safe_int(source_year)

    # Typical mileage adjustment.
    #
    # Older vehicle -> slightly more mileage.
    # Newer vehicle -> slightly less mileage.
    #
    # Noise remains deliberately small.
    annual_adjustment = 12_000 * age_difference

    if abs(age_difference) > 0:
        mileage += annual_adjustment

    noise_multiplier = float(
        rng.normal(
            loc=1.0,
            scale=0.08,
        )
    )

    mileage *= max(
        0.75,
        min(
            1.25,
            noise_multiplier,
        ),
    )

    mileage = float(
        np.clip(
            mileage,
            MIN_MILEAGE,
            MAX_MILEAGE,
        )
    )

    return int(
        round(
            mileage / 1000
        ) * 1000
    )


# =============================================================================
# SYNTHETIC ENGINE
# =============================================================================

def generate_engine(
    source_engine: float,
) -> int:

    engine = float(source_engine)

    # Engine displacement is normally very stable within the same model.
    #
    # Therefore we DO NOT generate arbitrary engine sizes.
    # Instead, retain the observed engine capacity with a tiny probability
    # of snapping to a nearby 50/100cc increment.
    #
    # This avoids producing nonsense such as a BMW 320D with 731cc.
    if rng.random() < 0.90:
        result = safe_int(engine)
    else:
        result = safe_int(
            engine
            + rng.choice(
                [-100, -50, 50, 100]
            )
        )

    # Snap to a sensible integer.
    result = max(
        MIN_ENGINE_CC,
        min(
            MAX_ENGINE_CC,
            result,
        ),
    )

    return int(result)


# =============================================================================
# SYNTHETIC PRICE
# =============================================================================

def generate_price(
    source_row: pd.Series,
    new_year: int,
    new_mileage: int,
    group_stats: dict[str, dict[str, float]],
    columns: dict[str, str],
) -> float:

    brand = normalize_brand(
        source_row[columns["brand"]]
    )

    model = normalize_text(
        source_row[columns["model"]]
    ).upper()

    group_key = f"{brand}|{model}"

    source_price = float(
        source_row[columns["price"]]
    )

    source_year = safe_int(
        source_row[columns["year"]]
    )

    source_mileage = float(
        source_row[columns["mileage"]]
    )

    # -------------------------------------------------------------------------
    # Start from the observed source price.
    # -------------------------------------------------------------------------

    price = source_price

    # -------------------------------------------------------------------------
    # Year effect.
    #
    # Small adjustment because synthetic rows only move +/- a few years.
    # We intentionally avoid a universal "price per year" formula because
    # different brands/models depreciate very differently.
    # -------------------------------------------------------------------------

    year_difference = new_year - source_year

    year_factor = (
        1.0
        + (
            0.035
            * year_difference
        )
    )

    year_factor = float(
        np.clip(
            year_factor,
            0.80,
            1.20,
        )
    )

    price *= year_factor

    # -------------------------------------------------------------------------
    # Mileage effect.
    #
    # Approximate 3% change per 20k km difference.
    # Again, intentionally conservative.
    # -------------------------------------------------------------------------

    if source_mileage > 0:

        mileage_difference = (
            new_mileage
            - source_mileage
        )

        mileage_factor = (
            1.0
            - (
                mileage_difference
                / 20_000
                * 0.03
            )
        )

        mileage_factor = float(
            np.clip(
                mileage_factor,
                0.75,
                1.25,
            )
        )

        price *= mileage_factor

    # -------------------------------------------------------------------------
    # Model-specific statistical correction.
    #
    # If enough real examples exist for this model, shrink the generated price
    # slightly toward the model's observed median.
    # -------------------------------------------------------------------------

    stats = group_stats.get(group_key)

    if stats:

        count = stats["count"]

        if count >= 5:

            median_price = stats["price_median"]

            # More observations = stronger confidence in the group median.
            shrinkage = min(
                0.20,
                0.05
                + (
                    count
                    / 100
                ),
            )

            price = (
                price
                * (1.0 - shrinkage)
                + median_price
                * shrinkage
            )

    # -------------------------------------------------------------------------
    # Small stochastic noise.
    #
    # Maximum ~3%.
    # -------------------------------------------------------------------------

    noise = float(
        rng.normal(
            loc=1.0,
            scale=0.015,
        )
    )

    noise = float(
        np.clip(
            noise,
            0.95,
            1.05,
        )
    )

    price *= noise

    # -------------------------------------------------------------------------
    # Final bounds.
    # -------------------------------------------------------------------------

    price = float(
        np.clip(
            price,
            MIN_PRICE_MILLIONS,
            MAX_PRICE_MILLIONS,
        )
    )

    return round(
        price,
        3,
    )


# =============================================================================
# SYNTHETIC ROW GENERATION
# =============================================================================

def generate_synthetic_row(
    source_row: pd.Series,
    group_stats: dict[str, dict[str, float]],
    columns: dict[str, str],
) -> pd.Series:

    row = source_row.copy()

    # -------------------------------------------------------------------------
    # Year
    # -------------------------------------------------------------------------

    source_year = float(
        source_row[columns["year"]]
    )

    new_year = generate_year(
        source_year
    )

    row[columns["year"]] = new_year

    # -------------------------------------------------------------------------
    # Mileage
    # -------------------------------------------------------------------------

    source_mileage = float(
        source_row[columns["mileage"]]
    )

    new_mileage = generate_mileage(
        source_mileage,
        source_year,
        new_year,
    )

    row[columns["mileage"]] = new_mileage

    # -------------------------------------------------------------------------
    # Engine
    # -------------------------------------------------------------------------

    source_engine = float(
        source_row[columns["engine"]]
    )

    new_engine = generate_engine(
        source_engine
    )

    row[columns["engine"]] = new_engine

    # -------------------------------------------------------------------------
    # Price
    # -------------------------------------------------------------------------

    row[columns["price"]] = generate_price(
        source_row,
        new_year,
        new_mileage,
        group_stats,
        columns,
    )

    # -------------------------------------------------------------------------
    # Preserve all categorical values.
    #
    # We intentionally DO NOT randomly change:
    #   - brand
    #   - model
    #   - fuel
    #   - transmission
    #   - condition
    #
    # because arbitrary combinations can create physically unrealistic
    # training examples.
    # -------------------------------------------------------------------------

    return row


# =============================================================================
# GENERATE DATASET
# =============================================================================

def generate_dataset(
    source_df: pd.DataFrame,
    columns: dict[str, str],
) -> pd.DataFrame:

    real_rows = len(source_df)

    synthetic_needed = TARGET_ROWS - real_rows

    if synthetic_needed <= 0:
        print()
        print(
            "Source dataset already contains at least "
            f"{TARGET_ROWS:,} rows."
        )

        return source_df.head(
            TARGET_ROWS
        ).copy()

    banner("DATASET SIZE PLAN")

    print(
        f"Real records:       {real_rows:,}"
    )

    print(
        f"Synthetic records:  {synthetic_needed:,}"
    )

    print(
        f"Final target:       {TARGET_ROWS:,}"
    )

    synthetic_fraction = (
        synthetic_needed
        / TARGET_ROWS
    )

    print(
        f"Synthetic fraction: {synthetic_fraction:.2%}"
    )

    if synthetic_fraction > MAX_SYNTHETIC_FRACTION:

        fail(
            "Synthetic fraction exceeds the configured safety limit."
        )

    banner("GENERATING SYNTHETIC DATA")

    print(
        f"Real records available:      {real_rows:,}"
    )

    print(
        f"Synthetic records required:  {synthetic_needed:,}"
    )

    # -------------------------------------------------------------------------
    # Build statistics from REAL data only.
    # -------------------------------------------------------------------------

    group_stats = build_group_statistics(
        source_df,
        columns,
    )

    # -------------------------------------------------------------------------
    # Prefer the required brands.
    #
    # We don't want synthetic rows to accidentally focus heavily on obscure
    # brands that are not part of the application's main prediction scope.
    # -------------------------------------------------------------------------

    brand_series = (
        source_df[columns["brand"]]
        .astype(str)
        .str.strip()
        .str.upper()
    )

    required_mask = brand_series.isin(
        {
            brand.upper()
            for brand in REQUIRED_BRANDS
        }
    )

    required_source = source_df[
        required_mask
    ].copy()

    if required_source.empty:
        fail(
            "No source records found for the required brands."
        )

    # -------------------------------------------------------------------------
    # Build sampling weights.
    #
    # Underrepresented required brands receive higher probability so the
    # synthetic data slightly improves balance.
    # -------------------------------------------------------------------------

    brand_counts = (
        required_source[
            columns["brand"]
        ]
        .astype(str)
        .str.strip()
        .str.upper()
        .value_counts()
    )

    weights = []

    for brand in (
        required_source[
            columns["brand"]
        ]
        .astype(str)
        .str.strip()
        .str.upper()
    ):

        count = max(
            1,
            int(
                brand_counts.get(
                    brand,
                    1,
                )
            ),
        )

        # Square-root inverse frequency.
        #
        # This balances underrepresented brands without forcing an artificial
        # 50/50 distribution.
        weight = 1.0 / math.sqrt(count)

        weights.append(weight)

    weights_array = np.asarray(
        weights,
        dtype=float,
    )

    weights_array /= weights_array.sum()

    # -------------------------------------------------------------------------
    # Existing configuration signatures.
    # -------------------------------------------------------------------------

    existing_keys = {
        configuration_key(
            row,
            columns,
        )
        for _, row in source_df.iterrows()
    }

    synthetic_rows: list[pd.Series] = []

    attempts = 0

    max_attempts = synthetic_needed * 100

    while (
        len(synthetic_rows) < synthetic_needed
        and attempts < max_attempts
    ):

        attempts += 1

        # ---------------------------------------------------------------------
        # Select a real seed row.
        # ---------------------------------------------------------------------

        selected_position = int(
            rng.choice(
                len(required_source),
                p=weights_array,
            )
        )

        source_row = required_source.iloc[
            selected_position
        ]

        synthetic_row = generate_synthetic_row(
            source_row,
            group_stats,
            columns,
        )

        # ---------------------------------------------------------------------
        # Validate generated row immediately.
        # ---------------------------------------------------------------------

        year = float(
            synthetic_row[columns["year"]]
        )

        engine = float(
            synthetic_row[columns["engine"]]
        )

        mileage = float(
            synthetic_row[columns["mileage"]]
        )

        price = float(
            synthetic_row[columns["price"]]
        )

        if not (
            MIN_YEAR
            <= year
            <= MAX_YEAR
        ):
            continue

        if not (
            MIN_ENGINE_CC
            <= engine
            <= MAX_ENGINE_CC
        ):
            continue

        if not (
            MIN_MILEAGE
            <= mileage
            <= MAX_MILEAGE
        ):
            continue

        if not (
            MIN_PRICE_MILLIONS
            <= price
            <= MAX_PRICE_MILLIONS
        ):
            continue

        # ---------------------------------------------------------------------
        # Synthetic configuration must not exactly duplicate an existing
        # configuration.
        #
        # Note:
        # It is acceptable for the model/year/etc. combination to be very
        # similar to a real row. Exact duplicates are what we prevent.
        # ---------------------------------------------------------------------

        key = configuration_key(
            synthetic_row,
            columns,
        )

        if key in existing_keys:
            continue

        # ---------------------------------------------------------------------
        # Add synthetic row.
        # ---------------------------------------------------------------------

        synthetic_rows.append(
            synthetic_row
        )

        existing_keys.add(key)

        generated_count = len(
            synthetic_rows
        )

        if (
            generated_count % 250 == 0
            or generated_count == synthetic_needed
        ):
            print(
                "Generated synthetic records: "
                f"{generated_count:,}/{synthetic_needed:,}"
            )

    if len(synthetic_rows) < synthetic_needed:

        fail(
            "Unable to generate the requested number of unique synthetic "
            "records.\n"
            f"Required: {synthetic_needed:,}\n"
            f"Generated: {len(synthetic_rows):,}\n"
            f"Attempts: {attempts:,}"
        )

    synthetic_df = pd.DataFrame(
        synthetic_rows,
        columns=source_df.columns,
    )

    print()
    print(
        f"Synthetic generation complete: "
        f"{len(synthetic_df):,}"
    )

    return synthetic_df


# =============================================================================
# SYNTHETIC VALIDATION
# =============================================================================

def validate_synthetic_data(
    synthetic_df: pd.DataFrame,
    columns: dict[str, str],
) -> None:

    banner("VALIDATING SYNTHETIC DATA")

    print(
        f"Synthetic rows before validation: "
        f"{len(synthetic_df):,}"
    )

    # -------------------------------------------------------------------------
    # Numeric conversion.
    #
    # This is important because DataFrame construction can sometimes result in
    # object dtype when source columns contain mixed values.
    # -------------------------------------------------------------------------

    synthetic_df[columns["year"]] = pd.to_numeric(
        synthetic_df[columns["year"]],
        errors="coerce",
    )

    synthetic_df[columns["engine"]] = pd.to_numeric(
        synthetic_df[columns["engine"]],
        errors="coerce",
    )

    synthetic_df[columns["mileage"]] = pd.to_numeric(
        synthetic_df[columns["mileage"]],
        errors="coerce",
    )

    synthetic_df[columns["price"]] = pd.to_numeric(
        synthetic_df[columns["price"]],
        errors="coerce",
    )

    # -------------------------------------------------------------------------
    # No NaNs.
    # -------------------------------------------------------------------------

    required_columns = [
        columns["brand"],
        columns["model"],
        columns["year"],
        columns["engine"],
        columns["mileage"],
        columns["fuel"],
        columns["gear"],
        columns["condition"],
        columns["price"],
    ]

    invalid_nulls = (
        synthetic_df[
            required_columns
        ]
        .isna()
        .any(axis=1)
    )

    if invalid_nulls.any():

        count = int(
            invalid_nulls.sum()
        )

        fail(
            f"Synthetic dataset contains {count} rows with missing values."
        )

    # -------------------------------------------------------------------------
    # Range checks.
    # -------------------------------------------------------------------------

    checks = [
        (
            "year",
            columns["year"],
            MIN_YEAR,
            MAX_YEAR,
        ),
        (
            "engine capacity",
            columns["engine"],
            MIN_ENGINE_CC,
            MAX_ENGINE_CC,
        ),
        (
            "mileage",
            columns["mileage"],
            MIN_MILEAGE,
            MAX_MILEAGE,
        ),
        (
            "price",
            columns["price"],
            MIN_PRICE_MILLIONS,
            MAX_PRICE_MILLIONS,
        ),
    ]

    for name, column, lower, upper in checks:

        values = synthetic_df[column]

        invalid = (
            ~values.between(
                lower,
                upper,
            )
        )

        if invalid.any():

            print(
                f"\nInvalid {name} values:"
            )

            print(
                synthetic_df.loc[
                    invalid,
                    [
                        columns["brand"],
                        columns["model"],
                        column,
                    ],
                ]
                .head(20)
                .to_string(index=False)
            )

            fail(
                f"Invalid {name} detected."
            )

    # -------------------------------------------------------------------------
    # Engine must be numeric and integer-like.
    # -------------------------------------------------------------------------

    engine_values = synthetic_df[
        columns["engine"]
    ]

    if not np.isfinite(
        engine_values.to_numpy(
            dtype=float
        )
    ).all():

        fail(
            "Non-finite engine capacity detected."
        )

    # -------------------------------------------------------------------------
    # Mileage must be non-negative.
    # -------------------------------------------------------------------------

    if (
        synthetic_df[
            columns["mileage"]
        ]
        < 0
    ).any():

        fail(
            "Negative mileage detected."
        )

    # -------------------------------------------------------------------------
    # Price must be positive.
    # -------------------------------------------------------------------------

    if (
        synthetic_df[
            columns["price"]
        ]
        <= 0
    ).any():

        fail(
            "Non-positive price detected."
        )

    # -------------------------------------------------------------------------
    # Remove exact duplicates inside synthetic dataset.
    # -------------------------------------------------------------------------

    before = len(
        synthetic_df
    )

    synthetic_df.drop_duplicates(
        inplace=True
    )

    removed = (
        before
        - len(synthetic_df)
    )

    print(
        f"Synthetic rows removed:            {removed:,}"
    )

    print(
        f"Synthetic rows after validation:   "
        f"{len(synthetic_df):,}"
    )

    if len(synthetic_df) != before:
        fail(
            "Synthetic duplicate rows were detected. "
            "Generation should have prevented this."
        )


# =============================================================================
# FINAL DATASET VALIDATION
# =============================================================================

def validate_final_dataset(
    final_df: pd.DataFrame,
    columns: dict[str, str],
) -> None:

    banner("FINAL DATASET VALIDATION")

    errors: list[str] = []

    # -------------------------------------------------------------------------
    # Row count.
    # -------------------------------------------------------------------------

    if len(final_df) != TARGET_ROWS:

        errors.append(
            f"Expected {TARGET_ROWS:,} rows, "
            f"got {len(final_df):,}."
        )

    # -------------------------------------------------------------------------
    # Exact duplicates.
    # -------------------------------------------------------------------------

    duplicates = int(
        final_df.duplicated().sum()
    )

    if duplicates:
        errors.append(
            f"{duplicates:,} exact duplicate rows detected."
        )

    # -------------------------------------------------------------------------
    # Required columns.
    # -------------------------------------------------------------------------

    required = [
        columns["brand"],
        columns["model"],
        columns["year"],
        columns["engine"],
        columns["mileage"],
        columns["fuel"],
        columns["gear"],
        columns["condition"],
        columns["price"],
    ]

    for column in required:

        if column not in final_df.columns:
            errors.append(
                f"Missing required column: {column}"
            )

    # -------------------------------------------------------------------------
    # Numeric conversion.
    # -------------------------------------------------------------------------

    numeric_columns = {
        "year": columns["year"],
        "engine": columns["engine"],
        "mileage": columns["mileage"],
        "price": columns["price"],
    }

    for name, column in numeric_columns.items():

        values = pd.to_numeric(
            final_df[column],
            errors="coerce",
        )

        if values.isna().any():

            errors.append(
                f"Invalid {name} values detected."
            )

    # -------------------------------------------------------------------------
    # Ranges.
    # -------------------------------------------------------------------------

    range_checks = [
        (
            "year",
            columns["year"],
            MIN_YEAR,
            MAX_YEAR,
        ),
        (
            "engine capacity",
            columns["engine"],
            MIN_ENGINE_CC,
            MAX_ENGINE_CC,
        ),
        (
            "mileage",
            columns["mileage"],
            MIN_MILEAGE,
            MAX_MILEAGE,
        ),
        (
            "price",
            columns["price"],
            MIN_PRICE_MILLIONS,
            MAX_PRICE_MILLIONS,
        ),
    ]

    for name, column, lower, upper in range_checks:

        values = pd.to_numeric(
            final_df[column],
            errors="coerce",
        )

        invalid = ~values.between(
            lower,
            upper,
        )

        if invalid.any():

            count = int(
                invalid.sum()
            )

            errors.append(
                f"Invalid {name} detected "
                f"({count:,} rows)."
            )

    # -------------------------------------------------------------------------
    # Required brands.
    # -------------------------------------------------------------------------

    brands = (
        final_df[
            columns["brand"]
        ]
        .astype(str)
        .str.strip()
        .str.upper()
    )

    for brand in REQUIRED_BRANDS:

        if not (
            brands
            == brand.upper()
        ).any():

            errors.append(
                f"Required brand missing: {brand}"
            )

    # -------------------------------------------------------------------------
    # Final result.
    # -------------------------------------------------------------------------

    if errors:

        print()
        print("VALIDATION FAILED")

        for error in errors:
            print(
                f"  [ERROR] {error}"
            )

        fail(
            "Final dataset validation failed."
        )

    print()
    print("VALIDATION PASSED")

    print(
        f"  [OK] Row count:             {len(final_df):,}"
    )

    print(
        f"  [OK] Exact duplicates:      {duplicates:,}"
    )

    print(
        f"  [OK] Required brands:       {len(REQUIRED_BRANDS)}"
    )

    print(
        f"  [OK] Engine capacity range: "
        f"{MIN_ENGINE_CC:,} - {MAX_ENGINE_CC:,} cc"
    )

    print(
        f"  [OK] Mileage range:         "
        f"{MIN_MILEAGE:,} - {MAX_MILEAGE:,} km"
    )

    print(
        f"  [OK] Price range:           "
        f"{MIN_PRICE_MILLIONS} - "
        f"{MAX_PRICE_MILLIONS} million"
    )


# =============================================================================
# FINAL STATISTICS
# =============================================================================

def print_statistics(
    df: pd.DataFrame,
    columns: dict[str, str],
) -> None:

    banner("FINAL DATASET STATISTICS")

    print(
        f"Total rows:        {len(df):,}"
    )

    print(
        f"Unique brands:     "
        f"{df[columns['brand']].nunique():,}"
    )

    print(
        f"Unique models:     "
        f"{df[columns['model']].nunique():,}"
    )

    print()

    print("Required brand distribution:")

    brand_counts = (
        df[
            columns["brand"]
        ]
        .astype(str)
        .str.strip()
        .str.upper()
        .value_counts()
    )

    for brand in REQUIRED_BRANDS:

        count = int(
            brand_counts.get(
                brand.upper(),
                0,
            )
        )

        percentage = (
            count
            / len(df)
            * 100
        )

        print(
            f"  {brand:<18} "
            f"{count:>6,} "
            f"({percentage:>5.2f}%)"
        )

    print()

    print("Price statistics:")

    prices = pd.to_numeric(
        df[columns["price"]],
        errors="coerce",
    )

    print(
        f"  Min:       Rs. {prices.min():,.3f}M"
    )

    print(
        f"  Median:    Rs. {prices.median():,.3f}M"
    )

    print(
        f"  Mean:      Rs. {prices.mean():,.3f}M"
    )

    print(
        f"  Max:       Rs. {prices.max():,.3f}M"
    )

    print()

    print("Engine statistics:")

    engines = pd.to_numeric(
        df[columns["engine"]],
        errors="coerce",
    )

    print(
        f"  Min:       {engines.min():,.0f} cc"
    )

    print(
        f"  Median:    {engines.median():,.0f} cc"
    )

    print(
        f"  Max:       {engines.max():,.0f} cc"
    )

    print()

    print("Mileage statistics:")

    mileage = pd.to_numeric(
        df[columns["mileage"]],
        errors="coerce",
    )

    print(
        f"  Min:       {mileage.min():,.0f} km"
    )

    print(
        f"  Median:    {mileage.median():,.0f} km"
    )

    print(
        f"  Max:       {mileage.max():,.0f} km"
    )


# =============================================================================
# SAVE
# =============================================================================

def save_dataset(
    df: pd.DataFrame,
    output_file: Path,
) -> None:

    banner("SAVING DATASET")

    output_file.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    # -------------------------------------------------------------------------
    # Ensure numeric columns are stored cleanly.
    # -------------------------------------------------------------------------

    df = df.copy()

    df["__temp_index__"] = np.arange(
        len(df)
    )

    # -------------------------------------------------------------------------
    # Save.
    # -------------------------------------------------------------------------

    df.drop(
        columns=["__temp_index__"],
        inplace=True,
    )

    df.to_csv(
        output_file,
        index=False,
        encoding="utf-8",
    )

    print(
        f"Output saved:\n{output_file}"
    )

    print()

    print(
        f"Output SHA-256:\n"
        f"{sha256_file(output_file)}"
    )

    print()

    print(
        f"File size: "
        f"{output_file.stat().st_size / 1024 / 1024:.2f} MB"
    )


# =============================================================================
# MAIN
# =============================================================================

def main() -> None:

    banner(
        "AUTO-VISION\n"
        "PRODUCTION VEHICLE DATASET AUGMENTATION"
    )

    print(
        f"Input:       {INPUT_FILE}"
    )

    print(
        f"Output:      {OUTPUT_FILE}"
    )

    print(
        f"Target rows: {TARGET_ROWS:,}"
    )

    print(
        f"Random seed: {RANDOM_SEED}"
    )

    if not INPUT_FILE.exists():

        fail(
            f"Input dataset does not exist:\n"
            f"{INPUT_FILE}"
        )

    source_hash = sha256_file(
        INPUT_FILE
    )

    print()
    print(
        f"Source SHA-256: {source_hash}"
    )

    # =========================================================================
    # LOAD
    # =========================================================================

    banner("LOADING SOURCE DATASET")

    try:

        source_df = pd.read_csv(
            INPUT_FILE,
            low_memory=False,
        )

    except Exception as exc:

        fail(
            f"Could not read source dataset:\n{exc}"
        )

    print(
        f"Raw records: {len(source_df):,}"
    )

    # =========================================================================
    # RESOLVE COLUMNS
    # =========================================================================

    try:

        columns = resolve_columns(
            source_df
        )

    except ValueError as exc:

        fail(str(exc))

    # =========================================================================
    # CLEAN
    # =========================================================================

    print()
    print("Cleaning dataset...")

    before_cleaning = len(
        source_df
    )

    source_df = clean_source_dataset(
        source_df,
        columns,
    )

    removed = (
        before_cleaning
        - len(source_df)
    )

    print(
        f"Rows before cleaning: {before_cleaning:,}"
    )

    print(
        f"Rows removed:         {removed:,}"
    )

    print(
        f"Rows after cleaning:  {len(source_df):,}"
    )

    # =========================================================================
    # SOURCE VALIDATION
    # =========================================================================

    validate_source(
        source_df,
        columns,
    )

    # =========================================================================
    # BRAND CHECK
    # =========================================================================

    validate_required_brands(
        source_df,
        columns,
    )

    # =========================================================================
    # GENERATE
    # =========================================================================

    synthetic_df = generate_dataset(
        source_df,
        columns,
    )

    # =========================================================================
    # VALIDATE SYNTHETIC
    # =========================================================================

    validate_synthetic_data(
        synthetic_df,
        columns,
    )

    # =========================================================================
    # BUILD FINAL
    # =========================================================================

    banner("BUILDING FINAL DATASET")

    final_df = pd.concat(
        [
            source_df,
            synthetic_df,
        ],
        ignore_index=True,
    )

    # -------------------------------------------------------------------------
    # Ensure exactly TARGET_ROWS.
    # -------------------------------------------------------------------------

    if len(final_df) > TARGET_ROWS:

        final_df = final_df.iloc[
            :TARGET_ROWS
        ].copy()

    elif len(final_df) < TARGET_ROWS:

        fail(
            f"Final dataset contains only "
            f"{len(final_df):,} rows. "
            f"Expected {TARGET_ROWS:,}."
        )

    # -------------------------------------------------------------------------
    # Shuffle.
    #
    # This is important. We don't want all real records first and synthetic
    # records at the end when train.py reads the CSV.
    # -------------------------------------------------------------------------

    final_df = (
        final_df
        .sample(
            frac=1.0,
            random_state=RANDOM_SEED,
        )
        .reset_index(drop=True)
    )

    # =========================================================================
    # FINAL VALIDATION
    # =========================================================================

    validate_final_dataset(
        final_df,
        columns,
    )

    # =========================================================================
    # STATISTICS
    # =========================================================================

    print_statistics(
        final_df,
        columns,
    )

    # =========================================================================
    # SAVE
    # =========================================================================

    save_dataset(
        final_df,
        OUTPUT_FILE,
    )

    # =========================================================================
    # COMPLETE
    # =========================================================================

    banner("DATASET GENERATION COMPLETE")

    print(
        f"Successfully generated: "
        f"{OUTPUT_FILE}"
    )

    print()
    print(
        "Next step:"
    )

    print(
        "  python train.py"
    )

    print()
    print(
        "IMPORTANT:"
    )

    print(
        "The generated dataset contains the original real records plus "
        "conservatively augmented records."
    )


# =============================================================================
# ENTRY POINT
# =============================================================================

if __name__ == "__main__":
    main()