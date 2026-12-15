"""
Apriori Algorithm and Association Rule Mining Module.

Uses `mlxtend.frequent_patterns.apriori` and `association_rules` to discover
frequent itemsets and strong product associations measured by Support,
Confidence, Lift, Leverage, and Conviction.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from mlxtend.frequent_patterns import apriori, association_rules


sns.set_theme(style="whitegrid", context="notebook")


def _format_itemset(itemset: Any) -> str:
    """Convert a frozenset of items into a readable comma-separated string."""
    if isinstance(itemset, (frozenset, set, list, tuple)):
        return ", ".join(sorted(str(x) for x in itemset))
    return str(itemset)


def mine_frequent_itemsets(
    encoded_df: pd.DataFrame,
    min_support: float = 0.002,
    max_len: Optional[int] = None,
) -> pd.DataFrame:
    """
    Run the Apriori algorithm on a one-hot encoded transaction DataFrame.

    Args:
        encoded_df: Boolean DataFrame where rows are baskets and columns are items.
        min_support: Minimum support threshold in (0, 1].
        max_len: Optional maximum length of itemsets to generate.

    Returns:
        DataFrame of frequent itemsets sorted by descending support, with
        readable `itemset_str`, `length`, and `support_pct` columns.
    """
    if encoded_df.empty:
        return pd.DataFrame(
            columns=["support", "itemsets", "length", "itemset_str", "support_pct"]
        )

    freq = apriori(
        encoded_df.astype(bool),
        min_support=min_support,
        use_colnames=True,
        max_len=max_len,
    )

    if freq.empty:
        return pd.DataFrame(
            columns=["support", "itemsets", "length", "itemset_str", "support_pct"]
        )

    freq["length"] = freq["itemsets"].apply(len)
    freq["itemset_str"] = freq["itemsets"].apply(_format_itemset)
    freq["support_pct"] = (freq["support"] * 100).round(3)
    freq = freq.sort_values(
        ["support", "length"], ascending=[False, True]
    ).reset_index(drop=True)
    return freq


def generate_rules(
    frequent_itemsets: pd.DataFrame,
    min_confidence: float = 0.10,
    min_lift: float = 1.0,
) -> pd.DataFrame:
    """
    Generate association rules from frequent itemsets.

    Args:
        frequent_itemsets: Output of `mine_frequent_itemsets`.
        min_confidence: Minimum confidence threshold in [0, 1].
        min_lift: Minimum lift filter (lift > 1 indicates positive correlation).

    Returns:
        Formatted DataFrame of association rules sorted by Lift and Confidence.
    """
    expected_cols = [
        "antecedents",
        "consequents",
        "antecedents_str",
        "consequents_str",
        "rule_str",
        "antecedent support",
        "consequent support",
        "support",
        "support_pct",
        "confidence",
        "confidence_pct",
        "lift",
        "leverage",
        "conviction",
        "antecedent_len",
        "consequent_len",
    ]

    if frequent_itemsets.empty or (frequent_itemsets["length"] >= 2).sum() == 0:
        return pd.DataFrame(columns=expected_cols)

    rules = association_rules(
        frequent_itemsets[["support", "itemsets"]],
        metric="confidence",
        min_threshold=min_confidence,
    )

    if rules.empty:
        return pd.DataFrame(columns=expected_cols)

    rules = rules[rules["lift"] >= min_lift].copy()
    if rules.empty:
        return pd.DataFrame(columns=expected_cols)

    rules["antecedents_str"] = rules["antecedents"].apply(_format_itemset)
    rules["consequents_str"] = rules["consequents"].apply(_format_itemset)
    rules["rule_str"] = rules["antecedents_str"] + " -> " + rules["consequents_str"]
    rules["support_pct"] = (rules["support"] * 100).round(3)
    rules["confidence_pct"] = (rules["confidence"] * 100).round(2)
    rules["antecedent_len"] = rules["antecedents"].apply(len)
    rules["consequent_len"] = rules["consequents"].apply(len)

    # Sort primarily by lift, then confidence, then support
    rules = rules.sort_values(
        ["lift", "confidence", "support"], ascending=[False, False, False]
    ).reset_index(drop=True)
    return rules


def filter_rules(
    rules_df: pd.DataFrame,
    search_query: str = "",
    min_lift: float = 0.0,
    sort_by: str = "lift",
    ascending: bool = False,
) -> pd.DataFrame:
    """
    Filter and sort generated association rules for interactive exploration.
    """
    if rules_df.empty:
        return rules_df

    filtered = rules_df[rules_df["lift"] >= min_lift].copy()
    if search_query.strip():
        q = search_query.strip().lower()
        mask = filtered["antecedents_str"].str.lower().str.contains(
            q, regex=False
        ) | filtered["consequents_str"].str.lower().str.contains(q, regex=False)
        filtered = filtered[mask]

    if sort_by in filtered.columns:
        filtered = filtered.sort_values(sort_by, ascending=ascending)

    return filtered.reset_index(drop=True)


def recommend_products(
    rules_df: pd.DataFrame, selected_product: str, top_k: int = 5
) -> pd.DataFrame:
    """
    Return recommended cross-sell items when `selected_product` is in the basket.
    """
    if rules_df.empty or not selected_product:
        return pd.DataFrame()

    target = selected_product.strip().lower()
    mask = rules_df["antecedents"].apply(lambda s: target in s)
    matches = rules_df[mask].sort_values(
        ["lift", "confidence", "support"], ascending=[False, False, False]
    )
    return matches.head(top_k).reset_index(drop=True)


def derive_business_insights(
    rules_df: pd.DataFrame,
    frequent_itemsets_df: pd.DataFrame,
    eda_kpis: Dict[str, Any],
    product_freq_df: pd.DataFrame,
) -> Dict[str, Any]:
    """
    Generate structured, data-backed retail business insights from actual results.
    """
    top_product = eda_kpis.get("top_product", "N/A")
    top_product_count = eda_kpis.get("top_product_count", 0)
    total_tx = eda_kpis.get("total_transactions", 1)
    top_product_pct = round(top_product_count / max(total_tx, 1) * 100, 2)

    multi_itemsets = frequent_itemsets_df[frequent_itemsets_df["length"] >= 2]
    top_pair_row = multi_itemsets.iloc[0] if not multi_itemsets.empty else None

    positive_rules = (
        rules_df[rules_df["lift"] > 1.0].copy() if not rules_df.empty else pd.DataFrame()
    )
    top_lift_rule = positive_rules.iloc[0] if not positive_rules.empty else None

    high_conf_rules = (
        rules_df.sort_values(["confidence", "lift"], ascending=[False, False])
        if not rules_df.empty
        else pd.DataFrame()
    )
    top_conf_rule = high_conf_rules.iloc[0] if not high_conf_rules.empty else None

    top_5_products = product_freq_df.head(5)["Product"].tolist()

    return {
        "anchor_product": {
            "name": top_product,
            "count": top_product_count,
            "transaction_pct": top_product_pct,
            "top_5_products": top_5_products,
        },
        "top_frequent_pair": (
            {
                "items": top_pair_row["itemset_str"],
                "support": round(float(top_pair_row["support"]), 4),
                "support_pct": float(top_pair_row["support_pct"]),
            }
            if top_pair_row is not None
            else None
        ),
        "strongest_lift_rule": (
            {
                "rule": top_lift_rule["rule_str"],
                "antecedent": top_lift_rule["antecedents_str"],
                "consequent": top_lift_rule["consequents_str"],
                "support": round(float(top_lift_rule["support"]), 4),
                "confidence": round(float(top_lift_rule["confidence"]), 4),
                "lift": round(float(top_lift_rule["lift"]), 4),
            }
            if top_lift_rule is not None
            else None
        ),
        "highest_confidence_rule": (
            {
                "rule": top_conf_rule["rule_str"],
                "antecedent": top_conf_rule["antecedents_str"],
                "consequent": top_conf_rule["consequents_str"],
                "support": round(float(top_conf_rule["support"]), 4),
                "confidence": round(float(top_conf_rule["confidence"]), 4),
                "lift": round(float(top_conf_rule["lift"]), 4),
            }
            if top_conf_rule is not None
            else None
        ),
        "top_rules_table": positive_rules.head(10)[
            [
                "rule_str",
                "support",
                "confidence",
                "lift",
                "leverage",
                "conviction",
            ]
        ]
        if not positive_rules.empty
        else pd.DataFrame(),
    }


def plot_support_confidence_lift(
    rules_df: pd.DataFrame, save_path: Optional[Path] = None
) -> plt.Figure:
    """Scatter plot of Support vs Confidence colored by Lift."""
    fig, ax = plt.subplots(figsize=(9.5, 6))
    if rules_df.empty:
        ax.text(0.5, 0.5, "No association rules found for current thresholds.", ha="center")
        ax.set_axis_off()
        return fig

    scatter = ax.scatter(
        rules_df["support"],
        rules_df["confidence"],
        c=rules_df["lift"],
        s=np.clip(rules_df["lift"] * 55, 45, 280),
        cmap="YlOrRd",
        alpha=0.82,
        edgecolors="#222222",
        linewidth=0.6,
    )
    cbar = plt.colorbar(scatter, ax=ax)
    cbar.set_label("Lift", fontsize=11)

    ax.set_title(
        "Association Rules: Support vs. Confidence (Colored by Lift)",
        fontsize=14,
        fontweight="bold",
        pad=12,
    )
    ax.set_xlabel("Support", fontsize=11)
    ax.set_ylabel("Confidence", fontsize=11)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def plot_top_rules_lift(
    rules_df: pd.DataFrame, top_n: int = 10, save_path: Optional[Path] = None
) -> plt.Figure:
    """Horizontal bar chart of the top N association rules ranked by Lift."""
    fig, ax = plt.subplots(figsize=(10.5, 6.2))
    if rules_df.empty:
        ax.text(0.5, 0.5, "No association rules found for current thresholds.", ha="center")
        ax.set_axis_off()
        return fig

    subset = rules_df.head(top_n).sort_values("lift", ascending=True)
    colors = sns.color_palette("mako", n_colors=len(subset))
    bars = ax.barh(subset["rule_str"], subset["lift"], color=colors)

    for bar, conf in zip(bars, subset["confidence"]):
        width = bar.get_width()
        ax.text(
            width + max(subset["lift"]) * 0.01,
            bar.get_y() + bar.get_height() / 2,
            f"Lift: {width:.2f} | Conf: {conf * 100:.1f}%",
            va="center",
            fontsize=8.8,
        )

    ax.axvline(1.0, color="#d62828", linestyle="--", linewidth=1.2, label="Neutral Lift = 1.0")
    ax.set_title(
        f"Top {len(subset)} Association Rules Ranked by Lift",
        fontsize=14,
        fontweight="bold",
        pad=12,
    )
    ax.set_xlabel("Lift", fontsize=11)
    ax.set_ylabel("Association Rule", fontsize=11)
    ax.set_xlim(0, max(subset["lift"]) * 1.28)
    ax.legend(loc="lower right")
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def plot_top_frequent_itemsets(
    frequent_itemsets: pd.DataFrame,
    min_length: int = 2,
    top_n: int = 15,
    save_path: Optional[Path] = None,
) -> plt.Figure:
    """Horizontal bar chart of top frequent multi-item sets by Support."""
    fig, ax = plt.subplots(figsize=(10.5, 6.2))
    subset = frequent_itemsets[frequent_itemsets["length"] >= min_length].head(top_n)

    if subset.empty:
        ax.text(
            0.5,
            0.5,
            f"No frequent itemsets of length >= {min_length} found.",
            ha="center",
        )
        ax.set_axis_off()
        return fig

    subset = subset.sort_values("support", ascending=True)
    colors = sns.color_palette("viridis", n_colors=len(subset))
    bars = ax.barh(subset["itemset_str"], subset["support_pct"], color=colors)

    for bar in bars:
        width = bar.get_width()
        ax.text(
            width + max(subset["support_pct"]) * 0.015,
            bar.get_y() + bar.get_height() / 2,
            f"{width:.2f}%",
            va="center",
            fontsize=9,
        )

    ax.set_title(
        f"Top {len(subset)} Frequent Product Combinations (Length >= {min_length})",
        fontsize=14,
        fontweight="bold",
        pad=12,
    )
    ax.set_xlabel("Support (% of Transactions)", fontsize=11)
    ax.set_ylabel("Frequent Itemset", fontsize=11)
    ax.set_xlim(0, max(subset["support_pct"]) * 1.18)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def plot_cooccurrence_heatmap(
    encoded_df: pd.DataFrame,
    top_n_items: int = 12,
    save_path: Optional[Path] = None,
) -> plt.Figure:
    """Heatmap of pairwise lift values among the top N most frequent products."""
    item_supports = encoded_df.mean().sort_values(ascending=False)
    top_items = item_supports.head(top_n_items).index.tolist()
    sub = encoded_df[top_items].astype(int)

    # Co-occurrence support matrix = (X^T X) / N
    n_tx = len(sub)
    co_counts = sub.T.dot(sub)
    co_support = co_counts / max(n_tx, 1)

    lift_matrix = pd.DataFrame(
        np.ones((len(top_items), len(top_items))), index=top_items, columns=top_items
    )
    for i in top_items:
        for j in top_items:
            if i == j:
                lift_matrix.loc[i, j] = np.nan
            else:
                denom = item_supports[i] * item_supports[j]
                lift_matrix.loc[i, j] = co_support.loc[i, j] / denom if denom > 0 else 0.0

    fig, ax = plt.subplots(figsize=(10.5, 8.2))
    sns.heatmap(
        lift_matrix,
        annot=True,
        fmt=".2f",
        cmap="coolwarm",
        center=1.0,
        linewidths=0.5,
        cbar_kws={"label": "Pairwise Lift (>1 = positive association)"},
        ax=ax,
    )
    ax.set_title(
        f"Pairwise Lift Heatmap Among Top {top_n_items} Products",
        fontsize=14,
        fontweight="bold",
        pad=12,
    )
    plt.xticks(rotation=40, ha="right", fontsize=9)
    plt.yticks(rotation=0, fontsize=9)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(save_path, dpi=300, bbox_inches="tight")
    return fig


def generate_all_apriori_charts(
    encoded_df: pd.DataFrame,
    frequent_itemsets: pd.DataFrame,
    rules_df: pd.DataFrame,
    graphs_dir: Path,
) -> Dict[str, Path]:
    """Generate and save all Apriori & Association Rule charts."""
    graphs_dir.mkdir(parents=True, exist_ok=True)
    saved: Dict[str, Path] = {}

    charts: List[Tuple[str, Path, plt.Figure]] = [
        (
            "support_vs_confidence_lift",
            graphs_dir / "support_vs_confidence_lift.png",
            plot_support_confidence_lift(
                rules_df, save_path=graphs_dir / "support_vs_confidence_lift.png"
            ),
        ),
        (
            "top_rules_by_lift",
            graphs_dir / "top_rules_by_lift.png",
            plot_top_rules_lift(
                rules_df, top_n=10, save_path=graphs_dir / "top_rules_by_lift.png"
            ),
        ),
        (
            "top_frequent_itemsets",
            graphs_dir / "top_frequent_itemsets.png",
            plot_top_frequent_itemsets(
                frequent_itemsets,
                min_length=2,
                top_n=15,
                save_path=graphs_dir / "top_frequent_itemsets.png",
            ),
        ),
        (
            "cooccurrence_heatmap",
            graphs_dir / "cooccurrence_heatmap.png",
            plot_cooccurrence_heatmap(
                encoded_df,
                top_n_items=12,
                save_path=graphs_dir / "cooccurrence_heatmap.png",
            ),
        ),
    ]

    for key, path, fig in charts:
        saved[key] = path
        plt.close(fig)

    return saved
