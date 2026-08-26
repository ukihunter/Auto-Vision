from __future__ import annotations

import re
from pathlib import Path

import numpy as np
import pandas as pd


# ============================================================
# CONFIG
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

INPUT_FILE = BASE_DIR / "data" / "vehicles_cleaned.csv"
OUTPUT_FILE = BASE_DIR / "data" / "vehicles_model_ready.csv"
REPORT_FILE = BASE_DIR / "data" / "dataset_cleaning_report.txt"

CURRENT_YEAR = 2026

# Conservative bounds.
MIN_YEAR = 1980
MAX_YEAR = CURRENT_YEAR

MIN_PRICE = 0.1          # Dataset price is in millions
MAX_PRICE = 1000.0       # Do NOT use this as an outlier filter.
MIN_ENGINE = 300
MAX_ENGINE = 8000
MIN_MILEAGE = 0
MAX_MILEAGE = 1_000_000

# A model/spec combination needs enough data to be useful.
MIN_MODEL_RECORDS = 2


# ============================================================
# HELPERS
# ============================================================

def normalize_text(value) -> str:
    """Normalize whitespace/casing while preserving readable values."""
    if pd.isna(value):
        return ""

    value = str(value).strip()
    value = re.sub(r"\s+", " ", value)

    return value


def normalize_key(value) -> str:
    """Normalization used for comparisons."""
    value = normalize_text(value)

    return (
        value
        .lower()
        .replace("-", " ")
        .replace("_", " ")
    )


def clean_numeric(series: pd.Series) -> pd.Series:
    """
    Convert values such as:
        '154,000'
        '154000 KM'
        '2,000'
    into numeric values.
    """
    return pd.to_numeric(
        series.astype(str)
        .str.replace(",", "", regex=False)
        .str.replace(r"[^\d.\-]", "", regex=True),
        errors="coerce",
    )


# ============================================================
# LOAD
# ============================================================

if not INPUT_FILE.exists():
    raise FileNotFoundError(
        f"Input dataset not found:\n{INPUT_FILE}"
    )

print("=" * 70)
print("AUTO-VISION DATASET CLEANER")
print("=" * 70)

df = pd.read_csv(INPUT_FILE)

original_rows = len(df)

print(f"\nInput file : {INPUT_FILE}")
print(f"Rows       : {original_rows}")
print(f"Columns    : {len(df.columns)}")


# ============================================================
# STANDARDIZE COLUMN NAMES
# ============================================================

df.columns = (
    df.columns
    .astype(str)
    .str.strip()
)


# ============================================================
# VERIFY REQUIRED COLUMNS
# ============================================================

required_columns = [
    "Brand",
    "Model",
    "YOM",
    "Engine (cc)",
    "Gear",
    "Fuel Type",
    "Millage(KM)",
    "Condition",
    "Price",
]

missing = [
    column
    for column in required_columns
    if column not in df.columns
]

if missing:
    raise ValueError(
        "Missing required columns:\n"
        + "\n".join(f"- {column}" for column in missing)
    )


# ============================================================
# REMOVE INDEX COLUMN
# ============================================================

index_columns = [
    column
    for column in df.columns
    if column.lower() in {
        "unnamed: 0",
        "index",
        "id",
    }
]

for column in index_columns:
    print(f"\nRemoving unnecessary column: {column}")
    df.drop(columns=column, inplace=True)


# ============================================================
# NORMALIZE TEXT COLUMNS
# ============================================================

text_columns = [
    "Brand",
    "Model",
    "Gear",
    "Fuel Type",
    "Town",
    "Leasing",
    "Condition",
    "AIR CONDITION",
    "POWER STEERING",
    "POWER MIRROR",
    "POWER WINDOW",
]

for column in text_columns:
    if column in df.columns:
        df[column] = df[column].map(normalize_text)


# ============================================================
# NORMALIZE COMMON CATEGORICAL VALUES
# ============================================================

def normalize_gear(value: str) -> str:
    key = normalize_key(value)

    mapping = {
        "auto": "Automatic",
        "automatic": "Automatic",
        "automated": "Automatic",

        "manual": "Manual",

        "cvt": "CVT",
        "continuously variable": "CVT",
    }

    return mapping.get(key, normalize_text(value))


def normalize_fuel(value: str) -> str:
    key = normalize_key(value)

    mapping = {
        "petrol": "Petrol",
        "gasoline": "Petrol",

        "diesel": "Diesel",

        "hybrid": "Hybrid",
        "petrol hybrid": "Hybrid",
        "gasoline hybrid": "Hybrid",

        "electric": "Electric",
        "ev": "Electric",

        "plugin hybrid": "Hybrid",
        "plug in hybrid": "Hybrid",
    }

    return mapping.get(key, normalize_text(value))


def normalize_condition(value: str) -> str:
    key = normalize_key(value)

    mapping = {
        "new": "NEW",
        "used": "USED",

        "excellent": "Excellent",
        "very good": "Very Good",
        "good": "Good",
        "fair": "Fair",
        "needs repair": "Needs Repair",
    }

    return mapping.get(key, normalize_text(value))


df["Gear"] = df["Gear"].map(normalize_gear)
df["Fuel Type"] = df["Fuel Type"].map(normalize_fuel)
df["Condition"] = df["Condition"].map(normalize_condition)


# ============================================================
# CLEAN NUMERIC COLUMNS
# ============================================================

df["YOM"] = clean_numeric(df["YOM"])
df["Engine (cc)"] = clean_numeric(df["Engine (cc)"])
df["Millage(KM)"] = clean_numeric(df["Millage(KM)"])
df["Price"] = clean_numeric(df["Price"])


# ============================================================
# CLEAN BRAND / MODEL
# ============================================================

df["Brand"] = (
    df["Brand"]
    .str.strip()
    .str.upper()
)

df["Model"] = (
    df["Model"]
    .str.strip()
    .str.upper()
)

# Collapse repeated spaces again after uppercase conversion.
df["Brand"] = df["Brand"].str.replace(
    r"\s+",
    " ",
    regex=True,
)

df["Model"] = df["Model"].str.replace(
    r"\s+",
    " ",
    regex=True,
)


# ============================================================
# REPORT
# ============================================================

report = []

def log(message: str):
    print(message)
    report.append(message)


log("\n" + "=" * 70)
log("CLEANING REPORT")
log("=" * 70)


# ============================================================
# 1. REMOVE COMPLETELY EMPTY VEHICLE RECORDS
# ============================================================

vehicle_core = [
    "Brand",
    "Model",
    "YOM",
    "Engine (cc)",
    "Gear",
    "Fuel Type",
    "Millage(KM)",
    "Condition",
    "Price",
]

before = len(df)

df = df.dropna(
    subset=vehicle_core,
    how="all",
)

removed = before - len(df)

log(
    f"\nEmpty vehicle rows removed: {removed}"
)


# ============================================================
# 2. REMOVE MISSING CRITICAL VALUES
# ============================================================

before = len(df)

df = df.dropna(
    subset=[
        "Brand",
        "Model",
        "YOM",
        "Engine (cc)",
        "Gear",
        "Fuel Type",
        "Millage(KM)",
        "Price",
    ]
)

removed = before - len(df)

log(
    f"Rows missing critical fields removed: {removed}"
)


# ============================================================
# 3. REMOVE IMPOSSIBLE VALUES
# ============================================================

invalid_mask = (
    (df["YOM"] < MIN_YEAR)
    | (df["YOM"] > MAX_YEAR)
    | (df["Engine (cc)"] < MIN_ENGINE)
    | (df["Engine (cc)"] > MAX_ENGINE)
    | (df["Millage(KM)"] < MIN_MILEAGE)
    | (df["Millage(KM)"] > MAX_MILEAGE)
    | (df["Price"] < MIN_PRICE)
    | (df["Price"] > MAX_PRICE)
)

invalid_count = int(invalid_mask.sum())

df = df.loc[~invalid_mask].copy()

log(
    f"Impossible numeric rows removed: {invalid_count}"
)


# ============================================================
# 4. REMOVE EMPTY CATEGORICAL VALUES
# ============================================================

before = len(df)

for column in [
    "Brand",
    "Model",
    "Gear",
    "Fuel Type",
]:
    df = df[df[column].str.strip() != ""]

removed = before - len(df)

log(
    f"Rows with empty categorical values removed: {removed}"
)


# ============================================================
# 5. REMOVE EXACT DUPLICATE VEHICLE LISTINGS
# ============================================================

duplicate_keys = [
    "Brand",
    "Model",
    "YOM",
    "Engine (cc)",
    "Gear",
    "Fuel Type",
    "Millage(KM)",
    "Condition",
    "Price",
]

before = len(df)

df = df.drop_duplicates(
    subset=duplicate_keys,
    keep="first",
)

removed = before - len(df)

log(
    f"Exact duplicate vehicle listings removed: {removed}"
)


# ============================================================
# 6. CREATE NORMALIZED KEYS
# ============================================================

df["_brand_key"] = df["Brand"].map(normalize_key)
df["_model_key"] = df["Model"].map(normalize_key)
df["_fuel_key"] = df["Fuel Type"].map(normalize_key)
df["_gear_key"] = df["Gear"].map(normalize_key)


# ============================================================
# 7. IDENTIFY RARE MODELS
# ============================================================

model_counts = (
    df.groupby(
        ["_brand_key", "_model_key"]
    )
    .size()
)

rare_model_count = int(
    (model_counts < MIN_MODEL_RECORDS).sum()
)

rare_vehicle_rows = int(
    model_counts[
        model_counts < MIN_MODEL_RECORDS
    ].sum()
)

log(
    "\nRare model analysis:"
)

log(
    f"Models with < {MIN_MODEL_RECORDS} records: "
    f"{rare_model_count}"
)

log(
    f"Vehicle rows belonging to rare models: "
    f"{rare_vehicle_rows}"
)

# IMPORTANT:
# We DO NOT remove these rows.
#
# CatBoost can still learn from them.
# Removing rare models would unnecessarily
# destroy legitimate information.


# ============================================================
# 8. FIND SUSPICIOUS PRICE VARIATION
# ============================================================

spec_keys = [
    "_brand_key",
    "_model_key",
    "YOM",
    "Engine (cc)",
    "Gear",
    "Fuel Type",
    "Millage(KM)",
]

spec_stats = (
    df.groupby(spec_keys)["Price"]
    .agg(
        count="count",
        minimum="min",
        median="median",
        maximum="max",
        std="std",
    )
    .reset_index()
)

spec_stats["price_ratio"] = (
    spec_stats["maximum"]
    / spec_stats["minimum"]
)

suspicious_specs = spec_stats[
    (spec_stats["count"] >= 2)
    & (
        spec_stats["price_ratio"] >= 2.5
    )
].copy()

log(
    "\nSuspicious identical-specification price groups:"
)

log(
    f"Groups with >= 2.5x price variation: "
    f"{len(suspicious_specs)}"
)

if len(suspicious_specs) > 0:
    log(
        "\nTop suspicious groups:"
    )

    display_columns = [
        "_brand_key",
        "_model_key",
        "YOM",
        "Engine (cc)",
        "Gear",
        "Fuel Type",
        "Millage(KM)",
        "count",
        "minimum",
        "median",
        "maximum",
        "price_ratio",
    ]

    log(
        suspicious_specs
        .sort_values(
            "price_ratio",
            ascending=False,
        )
        .head(25)
        .to_string(index=False)
    )


# ============================================================
# 9. PRICE OUTLIER DETECTION
# ============================================================

# IMPORTANT:
#
# We don't delete global price outliers.
#
# A BMW 740LE costing 575M may be legitimate.
#
# Instead, calculate robust outlier information
# inside each brand/model group.

group_columns = [
    "_brand_key",
    "_model_key",
]

group_stats = (
    df.groupby(group_columns)["Price"]
    .agg(
        model_median="median",
        model_q1=lambda x: x.quantile(0.25),
        model_q3=lambda x: x.quantile(0.75),
    )
    .reset_index()
)

df = df.merge(
    group_stats,
    on=group_columns,
    how="left",
)


df["model_iqr"] = (
    df["model_q3"]
    - df["model_q1"]
)

df["model_lower_bound"] = (
    df["model_q1"]
    - 3.0 * df["model_iqr"]
)

df["model_upper_bound"] = (
    df["model_q3"]
    + 3.0 * df["model_iqr"]
)

df["is_price_outlier"] = (
    (df["Price"] < df["model_lower_bound"])
    | (df["Price"] > df["model_upper_bound"])
)


price_outlier_count = int(
    df["is_price_outlier"].sum()
)

log(
    "\nRobust model-level price outliers detected: "
    f"{price_outlier_count}"
)

# Again:
#
# DO NOT automatically remove these.
#
# We flag them so they can be investigated.


# ============================================================
# 10. SUSPICIOUS ENGINE / FUEL COMBINATIONS
# ============================================================

engine_fuel_counts = (
    df.groupby(
        [
            "_brand_key",
            "_model_key",
            "Engine (cc)",
            "Fuel Type",
        ]
    )
    .size()
    .reset_index(name="count")
)

model_engine_fuel_stats = (
    engine_fuel_counts
    .groupby(
        [
            "_brand_key",
            "_model_key",
        ]
    )["count"]
    .agg(
        combinations="count",
    )
    .reset_index()
)

multi_spec_models = (
    model_engine_fuel_stats[
        model_engine_fuel_stats["combinations"] > 1
    ]
)

log(
    "\nModels with multiple engine/fuel combinations: "
    f"{len(multi_spec_models)}"
)


# ============================================================
# 11. CREATE DATA QUALITY SCORE
# ============================================================

df["data_quality_score"] = 100

# Missing optional fields.
for column in [
    "Condition",
    "Town",
]:
    if column in df.columns:
        df.loc[
            df[column].eq(""),
            "data_quality_score",
        ] -= 5

# Rare model.
model_count_map = (
    df.groupby(
        ["_brand_key", "_model_key"]
    )
    .size()
)

df["_model_count"] = [
    model_count_map.get(
        (brand, model),
        0,
    )
    for brand, model
    in zip(
        df["_brand_key"],
        df["_model_key"],
    )
]

df.loc[
    df["_model_count"] == 1,
    "data_quality_score",
] -= 10

df.loc[
    df["_model_count"] <= 3,
    "data_quality_score",
] -= 5

# Price outlier flag.
df.loc[
    df["is_price_outlier"],
    "data_quality_score",
] -= 20

df["data_quality_score"] = (
    df["data_quality_score"]
    .clip(lower=0, upper=100)
)


# ============================================================
# 12. SORT DATA
# ============================================================

df = df.sort_values(
    [
        "Brand",
        "Model",
        "YOM",
        "Price",
    ]
).reset_index(drop=True)


# ============================================================
# 13. REMOVE INTERNAL COLUMNS
# ============================================================

internal_columns = [
    "_brand_key",
    "_model_key",
    "_fuel_key",
    "_gear_key",
    "_model_count",
    "model_median",
    "model_q1",
    "model_q3",
    "model_iqr",
    "model_lower_bound",
    "model_upper_bound",
    "is_price_outlier",
]

df.drop(
    columns=[
        column
        for column in internal_columns
        if column in df.columns
    ],
    inplace=True,
)


# ============================================================
# 14. FINAL SANITY CHECK
# ============================================================

final_rows = len(df)

log(
    "\n" + "=" * 70
)

log(
    f"Original rows : {original_rows}"
)

log(
    f"Final rows    : {final_rows}"
)

log(
    f"Rows removed  : {original_rows - final_rows}"
)

log(
    f"Retention     : "
    f"{(final_rows / original_rows * 100):.2f}%"
)

log(
    f"Brands        : {df['Brand'].nunique()}"
)

log(
    f"Models        : "
    f"{df[['Brand', 'Model']].drop_duplicates().shape[0]}"
)

log(
    f"Price median  : "
    f"{df['Price'].median():.2f}M"
)

log(
    f"Price mean    : "
    f"{df['Price'].mean():.2f}M"
)

log(
    f"Price min     : "
    f"{df['Price'].min():.2f}M"
)

log(
    f"Price max     : "
    f"{df['Price'].max():.2f}M"
)


# ============================================================
# 15. SAVE
# ============================================================

df.to_csv(
    OUTPUT_FILE,
    index=False,
)

REPORT_FILE.write_text(
    "\n".join(report),
    encoding="utf-8",
)


# ============================================================
# FINISHED
# ============================================================

print("\n" + "=" * 70)
print("DATASET CLEANING COMPLETE")
print("=" * 70)

print(
    f"\nModel-ready dataset:"
    f"\n{OUTPUT_FILE}"
)

print(
    f"\nCleaning report:"
    f"\n{REPORT_FILE}"
)

print(
    "\nIMPORTANT:"
    "\nPrice outliers were FLAGGED rather than automatically deleted."
    "\nThis prevents legitimate luxury vehicles from being removed."
)

print(
    "\nNext step:"
    "\nRetrain CatBoost using vehicles_model_ready.csv."
)