"""
Data Loading, Cleaning, and Preprocessing Module for Market Basket Analytics.

This module handles:
1. Loading the retail transaction dataset (with automatic fallback to the
   bundled sample dataset if the main dataset is unavailable).
2. Inspecting raw data quality (missing values, duplicates, blank descriptions).
3. Cleaning records and grouping customer purchases into shopping baskets.
4. Encoding baskets into a one-hot boolean matrix suitable for the Apriori
   algorithm via `mlxtend.preprocessing.TransactionEncoder`.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import IO, Any, Dict, List, Optional, Tuple, Union

import pandas as pd
from mlxtend.preprocessing import TransactionEncoder


PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_DATA_PATH = PROJECT_ROOT / "data" / "groceries_dataset.csv"
SAMPLE_DATA_PATH = PROJECT_ROOT / "data" / "sample_groceries_dataset.csv"

DATASET_SOURCE_INFO = {
    "name": "Groceries Market Basket Dataset",
    "original_source": "Kaggle (Heeral Dedhia - Groceries Dataset) / Public Retail Transaction Benchmark",
    "url": "https://www.kaggle.com/datasets/heeraldedhia/groceries-dataset",
    "columns": {
        "Member_number": "Unique integer identifier assigned to each retail customer.",
        "Date": "Date of the grocery purchase in DD-MM-YYYY format.",
        "itemDescription": "Name/description of the grocery item bought in that transaction.",
    },
    "transaction_definition": (
        "Each unique combination of (Member_number, Date) represents one shopping "
        "basket (Transaction_ID), grouping all items purchased by a customer on a single visit."
    ),
}


@dataclass
class CleaningReport:
    """Stores step-by-step data quality and cleaning metrics."""

    dataset_used: str
    raw_rows: int
    raw_columns: int
    column_names: List[str]
    missing_values_before: Dict[str, int]
    blank_items_removed: int
    null_rows_removed: int
    duplicate_rows_removed: int
    cleaned_rows: int
    unique_customers: int
    unique_transactions: int
    unique_products: int
    date_min: str
    date_max: str
    missing_values_after: Dict[str, int] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        """Convert cleaning report to a plain dictionary."""
        return {
            "Dataset Used": self.dataset_used,
            "Raw Rows": self.raw_rows,
            "Raw Columns": self.raw_columns,
            "Null Rows Removed": self.null_rows_removed,
            "Blank Item Rows Removed": self.blank_items_removed,
            "Duplicate Basket-Item Rows Removed": self.duplicate_rows_removed,
            "Cleaned Rows": self.cleaned_rows,
            "Unique Customers": self.unique_customers,
            "Unique Transactions (Baskets)": self.unique_transactions,
            "Unique Products": self.unique_products,
            "Date Range": f"{self.date_min} to {self.date_max}",
        }


def resolve_dataset_path(data_path: Optional[Union[str, Path]] = None) -> Tuple[Path, str]:
    """
    Resolve which dataset file to load, falling back to the sample dataset if needed.

    Args:
        data_path: Optional explicit path to a CSV dataset.

    Returns:
        Tuple of (resolved Path, human-readable dataset label).
    """
    if data_path is not None:
        explicit = Path(data_path)
        if explicit.exists():
            return explicit, explicit.name
        raise FileNotFoundError(f"Specified dataset path does not exist: {explicit}")

    if DEFAULT_DATA_PATH.exists():
        return DEFAULT_DATA_PATH, "Groceries Dataset (groceries_dataset.csv)"

    if SAMPLE_DATA_PATH.exists():
        return SAMPLE_DATA_PATH, "Sample Groceries Dataset (sample_groceries_dataset.csv)"

    raise FileNotFoundError(
        "No dataset found in data/. Expected groceries_dataset.csv or sample_groceries_dataset.csv."
    )


def load_raw_data(
    source: Optional[Union[str, Path, IO[bytes], IO[str]]] = None
) -> Tuple[pd.DataFrame, str]:
    """
    Load raw transaction data from a file path or uploaded file buffer.

    Args:
        source: File path, file-like object, or None to use the default dataset.

    Returns:
        Tuple of (raw DataFrame, dataset label).
    """
    if source is not None and not isinstance(source, (str, Path)):
        df = pd.read_csv(source)
        label = getattr(source, "name", "Uploaded Dataset")
        return df, label

    resolved_path, label = resolve_dataset_path(source)
    df = pd.read_csv(resolved_path)
    return df, label


def _standardize_columns(df: pd.DataFrame) -> pd.DataFrame:
    """
    Ensure expected columns exist, normalizing common column name variants if uploaded.

    Expected canonical columns: Member_number, Date, itemDescription.
    """
    working = df.copy()
    working.columns = [str(col).strip() for col in working.columns]

    lower_map = {col.lower(): col for col in working.columns}
    rename_map: Dict[str, str] = {}

    if "member_number" in lower_map and lower_map["member_number"] != "Member_number":
        rename_map[lower_map["member_number"]] = "Member_number"
    if "date" in lower_map and lower_map["date"] != "Date":
        rename_map[lower_map["date"]] = "Date"
    if "itemdescription" in lower_map and lower_map["itemdescription"] != "itemDescription":
        rename_map[lower_map["itemdescription"]] = "itemDescription"

    if rename_map:
        working = working.rename(columns=rename_map)

    required = {"Member_number", "Date", "itemDescription"}
    missing = required - set(working.columns)
    if missing:
        raise ValueError(
            f"Dataset is missing required columns: {sorted(missing)}. "
            f"Found columns: {list(working.columns)}"
        )
    return working


def clean_transaction_data(
    raw_df: pd.DataFrame, dataset_label: str = "Groceries Dataset"
) -> Tuple[pd.DataFrame, CleaningReport]:
    """
    Clean the raw grocery transaction DataFrame and construct Transaction_ID.

    Cleaning steps:
    1. Standardize column names and record raw quality stats.
    2. Remove rows with null values in Member_number, Date, or itemDescription.
    3. Trim whitespace and normalize product names to clean lowercase text.
    4. Remove rows with empty/blank item descriptions.
    5. Parse Date into datetime (day-first format) and drop invalid dates.
    6. Create a composite Transaction_ID = '<Member_number>_<YYYY-MM-DD>'.
    7. Drop duplicate (Transaction_ID, itemDescription) pairs so each basket
       records unique presence of each product for Apriori binary encoding.

    Args:
        raw_df: Uncleaned DataFrame loaded from CSV.
        dataset_label: Human-readable label for reporting.

    Returns:
        Tuple of (cleaned DataFrame, CleaningReport).
    """
    df = _standardize_columns(raw_df)
    raw_rows, raw_cols = df.shape
    missing_before = {col: int(df[col].isna().sum()) for col in df.columns}

    # Drop rows with missing core fields
    before_null_drop = len(df)
    df = df.dropna(subset=["Member_number", "Date", "itemDescription"]).copy()
    null_rows_removed = before_null_drop - len(df)

    # Clean text fields
    df["itemDescription"] = (
        df["itemDescription"]
        .astype(str)
        .str.strip()
        .str.replace(r"\s+", " ", regex=True)
        .str.lower()
    )
    blank_mask = df["itemDescription"].isin(["", "nan", "none", "null"])
    blank_items_removed = int(blank_mask.sum())
    df = df[~blank_mask].copy()

    # Clean Member_number as string/int consistently
    df["Member_number"] = df["Member_number"].astype(str).str.strip()
    # Remove trailing .0 if parsed as float due to nulls
    df["Member_number"] = df["Member_number"].str.replace(r"\.0$", "", regex=True)

    # Parse Date cleanly (Groceries_dataset.csv uses DD-MM-YYYY)
    df["Parsed_Date"] = pd.to_datetime(df["Date"], dayfirst=True, errors="coerce")
    invalid_dates = int(df["Parsed_Date"].isna().sum())
    if invalid_dates > 0:
        null_rows_removed += invalid_dates
        df = df.dropna(subset=["Parsed_Date"]).copy()

    df["Year"] = df["Parsed_Date"].dt.year
    df["Month"] = df["Parsed_Date"].dt.to_period("M").astype(str)
    df["Day_of_Week"] = df["Parsed_Date"].dt.day_name()

    # Construct Transaction_ID representing a customer's basket on a specific date
    df["Transaction_ID"] = (
        df["Member_number"] + "_" + df["Parsed_Date"].dt.strftime("%Y-%m-%d")
    )

    # Deduplicate same item appearing multiple times in the same basket
    before_dedup = len(df)
    df = df.drop_duplicates(subset=["Transaction_ID", "itemDescription"]).copy()
    duplicate_rows_removed = before_dedup - len(df)

    df = df.sort_values(["Parsed_Date", "Member_number", "itemDescription"]).reset_index(
        drop=True
    )

    missing_after = {
        col: int(df[col].isna().sum())
        for col in ["Member_number", "Date", "itemDescription", "Transaction_ID"]
    }

    report = CleaningReport(
        dataset_used=dataset_label,
        raw_rows=raw_rows,
        raw_columns=raw_cols,
        column_names=list(raw_df.columns),
        missing_values_before=missing_before,
        blank_items_removed=blank_items_removed,
        null_rows_removed=null_rows_removed,
        duplicate_rows_removed=duplicate_rows_removed,
        cleaned_rows=len(df),
        unique_customers=int(df["Member_number"].nunique()),
        unique_transactions=int(df["Transaction_ID"].nunique()),
        unique_products=int(df["itemDescription"].nunique()),
        date_min=df["Parsed_Date"].min().strftime("%Y-%m-%d"),
        date_max=df["Parsed_Date"].max().strftime("%Y-%m-%d"),
        missing_values_after=missing_after,
    )
    return df, report


def build_baskets(cleaned_df: pd.DataFrame) -> Tuple[List[List[str]], pd.DataFrame]:
    """
    Group cleaned records by Transaction_ID into baskets and one-hot encode them.

    Args:
        cleaned_df: Cleaned DataFrame containing `Transaction_ID` and `itemDescription`.

    Returns:
        Tuple of:
        - baskets: List of item lists (one list per transaction).
        - encoded_df: Boolean one-hot DataFrame indexed by Transaction_ID.
    """
    grouped = cleaned_df.groupby("Transaction_ID")["itemDescription"].apply(list)
    baskets = grouped.tolist()

    encoder = TransactionEncoder()
    encoded_array = encoder.fit(baskets).transform(baskets)
    encoded_df = pd.DataFrame(
        encoded_array, columns=encoder.columns_, index=grouped.index
    )
    return baskets, encoded_df


def run_preprocessing_pipeline(
    source: Optional[Union[str, Path, IO[bytes], IO[str]]] = None,
    save_cleaned_path: Optional[Union[str, Path]] = None,
) -> Dict[str, Any]:
    """
    Execute the complete loading, cleaning, and basket encoding pipeline.

    Args:
        source: Optional file path or buffer; defaults to the bundled dataset.
        save_cleaned_path: Optional path to export the cleaned CSV.

    Returns:
        Dictionary with `raw_df`, `cleaned_df`, `report`, `baskets`, and `encoded_df`.
    """
    raw_df, label = load_raw_data(source)
    cleaned_df, report = clean_transaction_data(raw_df, dataset_label=label)
    baskets, encoded_df = build_baskets(cleaned_df)

    if save_cleaned_path is not None:
        out_path = Path(save_cleaned_path)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        cleaned_df.to_csv(out_path, index=False)

    return {
        "raw_df": raw_df,
        "cleaned_df": cleaned_df,
        "report": report,
        "baskets": baskets,
        "encoded_df": encoded_df,
    }
