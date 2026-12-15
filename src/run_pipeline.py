"""
End-to-End Batch Runner for Market Basket Analytics.

Runs data preprocessing, EDA, Apriori frequent itemset mining, association rule
generation, and saves all tables and charts to `outputs/`.
"""

from __future__ import annotations

import json
from pathlib import Path

from src.association_rules import (
    derive_business_insights,
    generate_all_apriori_charts,
    generate_rules,
    mine_frequent_itemsets,
)
from src.data_preprocessing import PROJECT_ROOT, run_preprocessing_pipeline
from src.eda import compute_eda_summary, generate_all_eda_charts


def main(min_support: float = 0.001, min_confidence: float = 0.10) -> None:
    """Execute the full pipeline and export results and graphs."""
    results_dir = PROJECT_ROOT / "outputs" / "results"
    graphs_dir = PROJECT_ROOT / "outputs" / "graphs"
    results_dir.mkdir(parents=True, exist_ok=True)
    graphs_dir.mkdir(parents=True, exist_ok=True)

    # 1. Preprocessing
    prep = run_preprocessing_pipeline(
        save_cleaned_path=results_dir / "cleaned_groceries_dataset.csv"
    )
    report = prep["report"]
    cleaned_df = prep["cleaned_df"]
    encoded_df = prep["encoded_df"]

    print("=== DATA CLEANING REPORT ===")
    for k, v in report.to_dict().items():
        print(f"  {k}: {v}")

    # 2. EDA
    eda = compute_eda_summary(cleaned_df)
    print("\n=== EDA KPIs ===")
    for k, v in eda["kpis"].items():
        print(f"  {k}: {v}")

    eda["product_frequency"].to_csv(results_dir / "product_frequency.csv", index=False)
    eda["basket_size_distribution"].to_csv(
        results_dir / "basket_size_distribution.csv", index=False
    )
    eda["monthly_trend"].to_csv(results_dir / "monthly_trend.csv", index=False)
    eda["weekday_trend"].to_csv(results_dir / "weekday_trend.csv", index=False)
    eda["top_pairs"].to_csv(results_dir / "top_product_pairs.csv", index=False)

    eda_charts = generate_all_eda_charts(eda, graphs_dir)
    print(f"\nGenerated {len(eda_charts)} EDA charts in {graphs_dir}")

    # 3. Apriori Sensitivity & Main Run
    print("\n=== APRIORI THRESHOLD EXPLORATION ===")
    for ms in [0.005, 0.003, 0.002, 0.001]:
        fi_tmp = mine_frequent_itemsets(encoded_df, min_support=ms)
        r_tmp = generate_rules(fi_tmp, min_confidence=min_confidence, min_lift=1.0)
        multi_cnt = int((fi_tmp["length"] >= 2).sum()) if not fi_tmp.empty else 0
        print(
            f"  min_support={ms:.3f}: total_itemsets={len(fi_tmp)}, "
            f"multi_itemsets={multi_cnt}, rules(conf>={min_confidence:.2f}, lift>=1.0)={len(r_tmp)}"
        )

    frequent_itemsets = mine_frequent_itemsets(encoded_df, min_support=min_support)
    rules_all = generate_rules(
        frequent_itemsets, min_confidence=min_confidence, min_lift=0.0
    )
    rules_positive = generate_rules(
        frequent_itemsets, min_confidence=min_confidence, min_lift=1.0
    )

    frequent_itemsets.to_csv(results_dir / "frequent_itemsets.csv", index=False)
    rules_all.to_csv(results_dir / "association_rules_all.csv", index=False)
    rules_positive.to_csv(results_dir / "association_rules.csv", index=False)

    apriori_charts = generate_all_apriori_charts(
        encoded_df, frequent_itemsets, rules_positive, graphs_dir
    )
    print(f"Generated {len(apriori_charts)} Apriori charts in {graphs_dir}")

    insights = derive_business_insights(
        rules_positive, frequent_itemsets, eda["kpis"], eda["product_frequency"]
    )
    summary_payload = {
        "cleaning_report": report.to_dict(),
        "eda_kpis": eda["kpis"],
        "apriori_params": {
            "min_support": min_support,
            "min_confidence": min_confidence,
            "total_frequent_itemsets": int(len(frequent_itemsets)),
            "multi_item_frequent_itemsets": int((frequent_itemsets["length"] >= 2).sum()),
            "total_rules_all_lift": int(len(rules_all)),
            "total_positive_lift_rules": int(len(rules_positive)),
        },
        "top_10_products": eda["product_frequency"].head(10).to_dict(orient="records"),
        "top_10_pairs": eda["top_pairs"].head(10).to_dict(orient="records"),
        "top_15_rules": rules_positive.head(15)[
            [
                "antecedents_str",
                "consequents_str",
                "rule_str",
                "support",
                "confidence",
                "lift",
                "leverage",
                "conviction",
            ]
        ].to_dict(orient="records"),
        "insights": {
            k: v for k, v in insights.items() if k != "top_rules_table"
        },
    }
    with open(results_dir / "project_summary.json", "w", encoding="utf-8") as f:
        json.dump(summary_payload, f, indent=2)

    print("\n=== TOP 10 ASSOCIATION RULES (LIFT >= 1.0) ===")
    if not rules_positive.empty:
        print(
            rules_positive[["rule_str", "support", "confidence", "lift"]]
            .head(10)
            .to_string(index=False)
        )
    else:
        print("No rules found with lift >= 1.0 at these thresholds.")


if __name__ == "__main__":
    main()
