"""
Exploratory Data Analysis (EDA) Module for Market Basket Analytics.

Computes transaction-level, product-level, and temporal statistics and
generates clean Matplotlib & Seaborn visualizations saved to `outputs/graphs/`.
"""

from __future__ import annotations

from collections import Counter
from itertools import combinations
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns


# Configure clean global visualization style
sns.set_theme(style="whitegrid", context="notebook")
PALETTE_PRIMARY = "#1f4e79"
PALETTE_ACCENT = "#2e86ab"
PALETTE_WARM = "#e07a5f"


def compute_eda_summary(cleaned_df: pd.DataFrame) -> Dict[str, Any]:
    """
    Compute core KPIs and summary DataFrames from the cleaned transaction table.

    Args:
        cleaned_df: Cleaned DataFrame produced by `data_preprocessing.py`.

    Returns:
        Dictionary containing KPI metrics and summary DataFrames:
        - `kpis`: dict of scalar KPIs
        - `product_frequency`: DataFrame of products sorted by purchase count
        - `basket_sizes`: Series of item counts per transaction
        - `basket_size_distribution`: DataFrame of basket sizes and counts
        - `monthly_trend`: DataFrame of monthly transaction and item counts
        - `weekday_trend`: DataFrame of day-of-week transaction counts
        - `top_pairs`: DataFrame of most common 2-item combinations
    """
    total_transactions = int(cleaned_df["Transaction_ID"].nunique())
    total_unique_products = int(cleaned_df["itemDescription"].nunique())
    total_customers = int(cleaned_df["Member_number"].nunique())
    total_item_purchases = int(len(cleaned_df))

    # Basket sizes
    basket_sizes = cleaned_df.groupby("Transaction_ID")["itemDescription"].count()
    avg_basket_size = float(basket_sizes.mean())
    median_basket_size = float(basket_sizes.median())
    max_basket_size = int(basket_sizes.max())
    min_basket_size = int(basket_sizes.min())
    multi_item_baskets = int((basket_sizes >= 2).sum())
    single_item_baskets = int((basket_sizes == 1).sum())

    # Product frequency
    prod_counts = cleaned_df["itemDescription"].value_counts().reset_index()
    prod_counts.columns = ["Product", "Purchase_Count"]
    prod_counts["Transaction_Pct"] = (
        prod_counts["Purchase_Count"] / total_transactions * 100
    ).round(2)
    prod_counts["Share_of_Items_Pct"] = (
        prod_counts["Purchase_Count"] / total_item_purchases * 100
    ).round(2)
    prod_counts["Cumulative_Share_Pct"] = (
        prod_counts["Share_of_Items_Pct"].cumsum().round(2)
    )

    # Basket size distribution
    dist = basket_sizes.value_counts().sort_index().reset_index()
    dist.columns = ["Items_Per_Basket", "Transaction_Count"]
    dist["Percentage"] = (dist["Transaction_Count"] / total_transactions * 100).round(2)

    # Monthly trend
    monthly = (
        cleaned_df.groupby("Month")
        .agg(
            Transactions=("Transaction_ID", "nunique"),
            Items_Sold=("itemDescription", "count"),
            Unique_Customers=("Member_number", "nunique"),
        )
        .reset_index()
        .sort_values("Month")
    )

    # Day of week trend
    weekday_order = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
    ]
    weekday = (
        cleaned_df.groupby("Day_of_Week")
        .agg(
            Transactions=("Transaction_ID", "nunique"),
            Items_Sold=("itemDescription", "count"),
        )
        .reindex(weekday_order)
        .dropna(how="all")
        .reset_index()
    )

    # Top co-occurring product pairs
    pair_counter: Counter = Counter()
    baskets = cleaned_df.groupby("Transaction_ID")["itemDescription"].apply(list)
    for items in baskets:
        if len(items) >= 2:
            for pair in combinations(sorted(set(items)), 2):
                pair_counter[pair] += 1

    top_pairs_list = [
        {
            "Product_A": pair[0],
            "Product_B": pair[1],
            "Pair_Label": f"{pair[0]} + {pair[1]}",
            "Co_Occurrence_Count": count,
            "Support_Pct": round(count / total_transactions * 100, 3),
        }
        for pair, count in pair_counter.most_common(30)
    ]
    top_pairs_df = pd.DataFrame(top_pairs_list)

    top_product_name = (
        str(prod_counts.iloc[0]["Product"]) if not prod_counts.empty else "N/A"
    )
    top_product_count = (
        int(prod_counts.iloc[0]["Purchase_Count"]) if not prod_counts.empty else 0
    )

    kpis = {
        "total_transactions": total_transactions,
        "total_unique_products": total_unique_products,
        "total_customers": total_customers,
        "total_item_purchases": total_item_purchases,
        "avg_basket_size": round(avg_basket_size, 2),
        "median_basket_size": round(median_basket_size, 2),
        "min_basket_size": min_basket_size,
        "max_basket_size": max_basket_size,
        "multi_item_baskets": multi_item_baskets,
        "single_item_baskets": single_item_baskets,
        "multi_item_pct": round(multi_item_baskets / total_transactions * 100, 2),
        "top_product": top_product_name,
        "top_product_count": top_product_count,
    }

    return {
        "kpis": kpis,
        "product_frequency": prod_counts,
        "basket_sizes": basket_sizes,
        "basket_size_distribution": dist,
        "monthly_trend": monthly,
        "weekday_trend": weekday,
        "top_pairs": top_pairs_df,
    }


def plot_top_products(
    product_freq: pd.DataFrame, top_n: int = 15, save_path: Optional[Path] = None
) -> plt.Figure:
    """Create a horizontal bar chart of the top N most frequently purchased products."""
    subset = product_freq.head(top_n).sort_values("Purchase_Count", ascending=True)

    fig, ax = plt.subplots(figsize=(10, 6.5))
    colors = sns.color_palette("Blues_d", n_colors=len(subset))
    bars = ax.barh(subset["Product"], subset["Purchase_Count"], color=colors)

    for bar, pct in zip(bars, subset["Transaction_Pct"]):
        width = bar.get_width()
        ax.text(
            width + max(subset["Purchase_Count"]) * 0.01,
            bar.get_y() + bar.get_height() / 2,
            f"{int(width):,} ({pct:.1f}%)",
            va="center",
            fontsize=9,
            color="#222222",
        )

    ax.set_title(
        f"Top {top_n} Most Frequently Purchased Products",
        fontsize=14,
        fontweight="bold",
        pad=12,
    )
    ax.set_xlabel("Number of Transactions", fontsize=11)
    ax.set_ylabel("Product", fontsize=11)
    ax.set_xlim(0, max(subset["Purchase_Count"]) * 1.18)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def plot_basket_size_distribution(
    dist_df: pd.DataFrame, avg_size: float, save_path: Optional[Path] = None
) -> plt.Figure:
    """Create a bar chart showing the distribution of items per transaction."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    sns.barplot(
        data=dist_df,
        x="Items_Per_Basket",
        y="Transaction_Count",
        color=PALETTE_ACCENT,
        ax=ax,
    )

    for patch in ax.patches:
        height = patch.get_height()
        if height > 0:
            ax.text(
                patch.get_x() + patch.get_width() / 2,
                height + max(dist_df["Transaction_Count"]) * 0.012,
                f"{int(height):,}",
                ha="center",
                fontsize=8.5,
            )

    ax.set_title(
        f"Basket Size Distribution (Average = {avg_size:.2f} items/basket)",
        fontsize=14,
        fontweight="bold",
        pad=12,
    )
    ax.set_xlabel("Number of Unique Items in Basket", fontsize=11)
    ax.set_ylabel("Number of Transactions", fontsize=11)
    ax.set_ylim(0, max(dist_df["Transaction_Count"]) * 1.12)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def plot_monthly_transactions(
    monthly_df: pd.DataFrame, save_path: Optional[Path] = None
) -> plt.Figure:
    """Create a line chart showing monthly transaction volume over time."""
    fig, ax = plt.subplots(figsize=(11, 5.2))
    ax.plot(
        monthly_df["Month"],
        monthly_df["Transactions"],
        marker="o",
        linewidth=2.4,
        color=PALETTE_PRIMARY,
        label="Unique Transactions",
    )
    ax.fill_between(
        range(len(monthly_df)),
        monthly_df["Transactions"],
        alpha=0.12,
        color=PALETTE_ACCENT,
    )

    ax.set_title(
        "Monthly Retail Transaction Trend", fontsize=14, fontweight="bold", pad=12
    )
    ax.set_xlabel("Month", fontsize=11)
    ax.set_ylabel("Number of Transactions", fontsize=11)
    plt.xticks(rotation=45, ha="right")
    ax.legend(frameon=True)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def plot_weekday_transactions(
    weekday_df: pd.DataFrame, save_path: Optional[Path] = None
) -> plt.Figure:
    """Create a bar chart of transaction counts by day of the week."""
    fig, ax = plt.subplots(figsize=(9.5, 5.2))
    sns.barplot(
        data=weekday_df,
        x="Day_of_Week",
        y="Transactions",
        palette="viridis",
        hue="Day_of_Week",
        legend=False,
        ax=ax,
    )

    for patch in ax.patches:
        height = patch.get_height()
        ax.text(
            patch.get_x() + patch.get_width() / 2,
            height + max(weekday_df["Transactions"]) * 0.01,
            f"{int(height):,}",
            ha="center",
            fontsize=9,
        )

    ax.set_title(
        "Transactions by Day of the Week", fontsize=14, fontweight="bold", pad=12
    )
    ax.set_xlabel("Day of Week", fontsize=11)
    ax.set_ylabel("Number of Transactions", fontsize=11)
    ax.set_ylim(0, max(weekday_df["Transactions"]) * 1.12)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def plot_top_product_pairs(
    top_pairs_df: pd.DataFrame, top_n: int = 15, save_path: Optional[Path] = None
) -> plt.Figure:
    """Create a horizontal bar chart of the most frequently co-occurring product pairs."""
    subset = top_pairs_df.head(top_n).sort_values(
        "Co_Occurrence_Count", ascending=True
    )

    fig, ax = plt.subplots(figsize=(10.5, 6.5))
    colors = sns.color_palette("crest", n_colors=len(subset))
    bars = ax.barh(subset["Pair_Label"], subset["Co_Occurrence_Count"], color=colors)

    for bar, sup in zip(bars, subset["Support_Pct"]):
        width = bar.get_width()
        ax.text(
            width + max(subset["Co_Occurrence_Count"]) * 0.01,
            bar.get_y() + bar.get_height() / 2,
            f"{int(width):,} ({sup:.2f}%)",
            va="center",
            fontsize=9,
        )

    ax.set_title(
        f"Top {top_n} Most Popular Product Combinations (Pairs)",
        fontsize=14,
        fontweight="bold",
        pad=12,
    )
    ax.set_xlabel("Co-Occurrence Count (Baskets Containing Both Items)", fontsize=11)
    ax.set_ylabel("Product Combination", fontsize=11)
    ax.set_xlim(0, max(subset["Co_Occurrence_Count"]) * 1.2)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def plot_pareto_curve(
    product_freq: pd.DataFrame, top_n: int = 30, save_path: Optional[Path] = None
) -> plt.Figure:
    """Create a Pareto chart showing cumulative item purchase concentration."""
    subset = product_freq.head(top_n).copy()
    x = np.arange(len(subset))

    fig, ax1 = plt.subplots(figsize=(11, 5.5))
    ax1.bar(x, subset["Purchase_Count"], color=PALETTE_ACCENT, alpha=0.85, label="Purchases")
    ax1.set_ylabel("Purchase Count", fontsize=11, color=PALETTE_PRIMARY)
    ax1.set_xticks(x)
    ax1.set_xticklabels(subset["Product"], rotation=60, ha="right", fontsize=8.5)

    ax2 = ax1.twinx()
    ax2.plot(
        x,
        subset["Cumulative_Share_Pct"],
        color=PALETTE_WARM,
        marker="o",
        markersize=4,
        linewidth=2,
        label="Cumulative Share (%)",
    )
    ax2.set_ylabel("Cumulative Share of Total Purchases (%)", fontsize=11, color=PALETTE_WARM)
    ax2.set_ylim(0, 105)

    ax1.set_title(
        f"Product Purchase Concentration (Top {top_n} Products Pareto Chart)",
        fontsize=14,
        fontweight="bold",
        pad=12,
    )
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def generate_all_eda_charts(
    eda_summary: Dict[str, Any], graphs_dir: Path
) -> Dict[str, Path]:
    """
    Generate and save all EDA charts to `graphs_dir` and close figures cleanly.

    Returns:
        Mapping of chart keys to saved file paths.
    """
    graphs_dir.mkdir(parents=True, exist_ok=True)
    saved: Dict[str, Path] = {}

    specs: List[Tuple[str, Path, plt.Figure]] = [
        (
            "top_15_products",
            graphs_dir / "top_15_products.png",
            plot_top_products(
                eda_summary["product_frequency"],
                top_n=15,
                save_path=graphs_dir / "top_15_products.png",
            ),
        ),
        (
            "basket_size_distribution",
            graphs_dir / "basket_size_distribution.png",
            plot_basket_size_distribution(
                eda_summary["basket_size_distribution"],
                avg_size=eda_summary["kpis"]["avg_basket_size"],
                save_path=graphs_dir / "basket_size_distribution.png",
            ),
        ),
        (
            "monthly_transactions",
            graphs_dir / "monthly_transactions.png",
            plot_monthly_transactions(
                eda_summary["monthly_trend"],
                save_path=graphs_dir / "monthly_transactions.png",
            ),
        ),
        (
            "day_of_week_transactions",
            graphs_dir / "day_of_week_transactions.png",
            plot_weekday_transactions(
                eda_summary["weekday_trend"],
                save_path=graphs_dir / "day_of_week_transactions.png",
            ),
        ),
        (
            "top_product_pairs",
            graphs_dir / "top_product_pairs.png",
            plot_top_product_pairs(
                eda_summary["top_pairs"],
                top_n=15,
                save_path=graphs_dir / "top_product_pairs.png",
            ),
        ),
        (
            "item_frequency_pareto",
            graphs_dir / "item_frequency_pareto.png",
            plot_pareto_curve(
                eda_summary["product_frequency"],
                top_n=30,
                save_path=graphs_dir / "item_frequency_pareto.png",
            ),
        ),
    ]

    for key, path, fig in specs:
        saved[key] = path
        plt.close(fig)

    return saved
