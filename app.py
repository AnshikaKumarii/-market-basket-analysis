"""
Market Basket Analytics Dashboard using the Apriori Algorithm.

Interactive Streamlit application covering:
1. Home Dashboard
2. Dataset Overview
3. Data Cleaning
4. Exploratory Data Analysis
5. Frequent Itemsets
6. Association Rules
7. Business Insights
8. Conclusion
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any, Dict, Optional

import pandas as pd
import plotly.express as px
import streamlit as st

from src.association_rules import (
    derive_business_insights,
    filter_rules,
    generate_rules,
    mine_frequent_itemsets,
    recommend_products,
)
from src.data_preprocessing import (
    DATASET_SOURCE_INFO,
    DEFAULT_DATA_PATH,
    SAMPLE_DATA_PATH,
    build_baskets,
    clean_transaction_data,
    load_raw_data,
)
from src.eda import compute_eda_summary


st.set_page_config(
    page_title="Market Basket Analytics | Apriori Dashboard",
    page_icon="🛒",
    layout="wide",
    initial_sidebar_state="expanded",
)

# Custom CSS for clean, modern, responsive UI and KPI cards
st.markdown(
    """
    <style>
        .main .block-container {
            padding-top: 1.4rem;
            padding-bottom: 2.2rem;
            max-width: 1380px;
        }
        .hero-banner {
            background: linear-gradient(135deg, #0f2942 0%, #1d4e89 60%, #2e86ab 100%);
            color: #ffffff;
            padding: 1.5rem 1.8rem;
            border-radius: 14px;
            margin-bottom: 1.2rem;
            box-shadow: 0 6px 18px rgba(15, 41, 66, 0.16);
        }
        .hero-banner h1 {
            margin: 0;
            font-size: 1.85rem;
            font-weight: 700;
            color: #ffffff;
        }
        .hero-banner p {
            margin: 0.4rem 0 0 0;
            font-size: 0.98rem;
            color: #e6f0fa;
        }
        .kpi-card {
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-left: 5px solid #1d4e89;
            border-radius: 10px;
            padding: 0.95rem 1.1rem;
            box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
            margin-bottom: 0.6rem;
        }
        .kpi-label {
            font-size: 0.78rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            color: #475569;
            margin-bottom: 0.2rem;
        }
        .kpi-value {
            font-size: 1.55rem;
            font-weight: 700;
            color: #0f172a;
            line-height: 1.2;
        }
        .kpi-sub {
            font-size: 0.78rem;
            color: #64748b;
            margin-top: 0.2rem;
        }
        .insight-box {
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 10px;
            padding: 1rem 1.15rem;
            margin-bottom: 0.85rem;
        }
        .insight-box h4 {
            margin: 0 0 0.45rem 0;
            color: #0f2942;
            font-size: 1.02rem;
        }
        .insight-box p, .insight-box li {
            color: #334155;
            font-size: 0.92rem;
        }
        @media (max-width: 768px) {
            .hero-banner h1 { font-size: 1.35rem; }
            .kpi-value { font-size: 1.25rem; }
        }
    </style>
    """,
    unsafe_allow_html=True,
)


def render_kpi_card(label: str, value: str, subtext: str = "") -> None:
    """Render a styled KPI metric card."""
    sub_html = f'<div class="kpi-sub">{subtext}</div>' if subtext else ""
    st.markdown(
        f"""
        <div class="kpi-card">
            <div class="kpi-label">{label}</div>
            <div class="kpi-value">{value}</div>
            {sub_html}
        </div>
        """,
        unsafe_allow_html=True,
    )


@st.cache_data(show_spinner=False)
def load_and_prepare_data(dataset_mode: str, uploaded_bytes: Optional[bytes], uploaded_name: str) -> Dict[str, Any]:
    """Load, clean, encode, and summarize dataset with caching."""
    if dataset_mode == "Upload Custom CSV" and uploaded_bytes is not None:
        from io import BytesIO

        buf = BytesIO(uploaded_bytes)
        buf.name = uploaded_name
        raw_df, label = load_raw_data(buf)
    elif dataset_mode == "Sample Dataset (Offline Fallback)":
        raw_df, label = load_raw_data(SAMPLE_DATA_PATH)
    else:
        raw_df, label = load_raw_data(None)

    cleaned_df, report = clean_transaction_data(raw_df, dataset_label=label)
    baskets, encoded_df = build_baskets(cleaned_df)
    eda = compute_eda_summary(cleaned_df)

    return {
        "raw_df": raw_df,
        "cleaned_df": cleaned_df,
        "report": report,
        "baskets": baskets,
        "encoded_df": encoded_df,
        "eda": eda,
    }


@st.cache_data(show_spinner=False)
def run_apriori_cached(
    encoded_df: pd.DataFrame,
    min_support: float,
    min_confidence: float,
    min_lift: float,
) -> Dict[str, pd.DataFrame]:
    """Run Apriori and association rule mining with caching."""
    freq_itemsets = mine_frequent_itemsets(encoded_df, min_support=min_support)
    rules_df = generate_rules(
        freq_itemsets, min_confidence=min_confidence, min_lift=min_lift
    )
    return {"frequent_itemsets": freq_itemsets, "rules": rules_df}


# ---------------------------------------------------------------------------
# Sidebar Controls & Navigation
# ---------------------------------------------------------------------------
with st.sidebar:
    st.markdown("### 🛒 Market Basket Analytics")
    st.caption("Association Rule Mining using the Apriori Algorithm")

    PAGES = [
        "1. Home Dashboard",
        "2. Dataset Overview",
        "3. Data Cleaning",
        "4. Exploratory Data Analysis",
        "5. Frequent Itemsets",
        "6. Association Rules",
        "7. Business Insights",
        "8. Conclusion",
    ]
    selected_page = st.radio("Navigation", PAGES, index=0)

    st.divider()
    st.markdown("#### 📂 Dataset Selection")
    dataset_options = [
        "Groceries Dataset (Default)",
        "Sample Dataset (Offline Fallback)",
        "Upload Custom CSV",
    ]
    dataset_mode = st.selectbox("Data Source", dataset_options, index=0)
    uploaded_file = None
    if dataset_mode == "Upload Custom CSV":
        uploaded_file = st.file_uploader(
            "Upload CSV (Member_number, Date, itemDescription)",
            type=["csv"],
        )
        if uploaded_file is None:
            st.info("Upload a CSV or switch back to the Groceries Dataset.")

    st.divider()
    st.markdown("#### ⚙️ Apriori Parameters")
    min_support = st.slider(
        "Minimum Support",
        min_value=0.0005,
        max_value=0.0200,
        value=0.0010,
        step=0.0005,
        format="%.4f",
        help="Minimum fraction of all baskets containing an itemset (0.0010 = 0.10%).",
    )
    min_confidence = st.slider(
        "Minimum Confidence",
        min_value=0.05,
        max_value=0.60,
        value=0.10,
        step=0.01,
        format="%.2f",
        help="Minimum conditional probability P(Consequent | Antecedent).",
    )
    min_lift = st.slider(
        "Minimum Lift",
        min_value=0.50,
        max_value=3.00,
        value=1.00,
        step=0.05,
        format="%.2f",
        help="Lift > 1.0 indicates items are bought together more often than chance.",
    )

# Load data safely
try:
    uploaded_bytes = uploaded_file.getvalue() if uploaded_file is not None else None
    uploaded_name = uploaded_file.name if uploaded_file is not None else ""
    if dataset_mode == "Upload Custom CSV" and uploaded_bytes is None:
        effective_mode = "Groceries Dataset (Default)"
    else:
        effective_mode = dataset_mode

    bundle = load_and_prepare_data(effective_mode, uploaded_bytes, uploaded_name)
except Exception as exc:
    st.error(f"Failed to load dataset: {exc}")
    st.stop()

raw_df = bundle["raw_df"]
cleaned_df = bundle["cleaned_df"]
report = bundle["report"]
encoded_df = bundle["encoded_df"]
eda = bundle["eda"]
kpis = eda["kpis"]

apriori_out = run_apriori_cached(encoded_df, min_support, min_confidence, min_lift)
freq_itemsets = apriori_out["frequent_itemsets"]
rules_df = apriori_out["rules"]

# Hero header shown on every page
st.markdown(
    f"""
    <div class="hero-banner">
        <h1>Market Basket Analytics Using Apriori Algorithm</h1>
        <p>Active Dataset: <b>{report.dataset_used}</b> &nbsp;|&nbsp;
        Transactions: <b>{kpis['total_transactions']:,}</b> &nbsp;|&nbsp;
        Min Support: <b>{min_support:.4f}</b> &nbsp;|&nbsp;
        Min Confidence: <b>{min_confidence:.2f}</b> &nbsp;|&nbsp;
        Min Lift: <b>{min_lift:.2f}</b></p>
    </div>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------------------------
# PAGE 1: HOME DASHBOARD
# ---------------------------------------------------------------------------
if selected_page == "1. Home Dashboard":
    st.subheader("Executive Overview")
    c1, c2, c3, c4 = st.columns(4)
    with c1:
        render_kpi_card(
            "Total Transactions",
            f"{kpis['total_transactions']:,}",
            f"Across {kpis['total_customers']:,} unique customers",
        )
    with c2:
        render_kpi_card(
            "Unique Products",
            f"{kpis['total_unique_products']:,}",
            f"{kpis['total_item_purchases']:,} cleaned line items",
        )
    with c3:
        render_kpi_card(
            "Avg Basket Size",
            f"{kpis['avg_basket_size']:.2f} items",
            f"Median: {kpis['median_basket_size']:.0f} | Max: {kpis['max_basket_size']}",
        )
    with c4:
        render_kpi_card(
            "Association Rules",
            f"{len(rules_df):,}",
            f"From {len(freq_itemsets):,} frequent itemsets",
        )

    left, right = st.columns(2)
    with left:
        st.markdown("#### Top 10 Most Purchased Products")
        top10 = eda["product_frequency"].head(10).sort_values("Purchase_Count")
        fig_prod = px.bar(
            top10,
            x="Purchase_Count",
            y="Product",
            orientation="h",
            text="Purchase_Count",
            color="Purchase_Count",
            color_continuous_scale="Blues",
        )
        fig_prod.update_layout(
            height=400,
            margin=dict(l=10, r=20, t=20, b=20),
            coloraxis_showscale=False,
            xaxis_title="Transactions",
            yaxis_title="",
            yaxis=dict(automargin=True),
        )
        st.plotly_chart(fig_prod, use_container_width=True)

    with right:
        st.markdown("#### Top 10 Association Rules by Lift")
        if rules_df.empty:
            st.warning("No rules match the current thresholds. Try lowering Min Support or Min Confidence.")
        else:
            top_rules_plot = rules_df.head(10).sort_values("lift", ascending=True)
            fig_rules = px.bar(
                top_rules_plot,
                x="lift",
                y="rule_str",
                orientation="h",
                color="confidence",
                color_continuous_scale="Tealgrn",
                hover_data=["support", "confidence", "lift"],
            )
            fig_rules.update_layout(
                height=400,
                margin=dict(l=10, r=15, t=20, b=20),
                xaxis_title="Lift",
                yaxis_title="",
                yaxis=dict(automargin=True, tickfont=dict(size=10)),
            )
            st.plotly_chart(fig_rules, use_container_width=True)

    st.markdown("#### Key Project Objectives & Architecture Summary")
    o1, o2, o3 = st.columns(3)
    with o1:
        st.markdown(
            """
            <div class="insight-box">
                <h4>1. Data Engineering</h4>
                <p>Cleans raw retail transaction logs, removes duplicate basket-item records, groups customer visits into shopping baskets, and builds a one-hot encoded transaction matrix.</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with o2:
        st.markdown(
            """
            <div class="insight-box">
                <h4>2. Apriori Pattern Mining</h4>
                <p>Applies the downward-closure property via <code>mlxtend</code> to mine frequent itemsets and compute Support, Confidence, Lift, Leverage, and Conviction.</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with o3:
        st.markdown(
            """
            <div class="insight-box">
                <h4>3. Retail Decision Support</h4>
                <p>Translates discovered associations into shelf placement, cross-selling, combo bundles, targeted promotions, and inventory co-stocking strategies.</p>
            </div>
            """,
            unsafe_allow_html=True,
        )


# ---------------------------------------------------------------------------
# PAGE 2: DATASET OVERVIEW
# ---------------------------------------------------------------------------
elif selected_page == "2. Dataset Overview":
    st.subheader("Dataset Overview & Schema")

    col1, col2 = st.columns([1.2, 1])
    with col1:
        st.markdown(
            f"""
            **Dataset Name:** {DATASET_SOURCE_INFO['name']}  
            **Source:** {DATASET_SOURCE_INFO['original_source']}  
            **Reference URL:** [{DATASET_SOURCE_INFO['url']}]({DATASET_SOURCE_INFO['url']})  
            **Date Coverage:** `{report.date_min}` to `{report.date_max}`  
            **Transaction Grouping Rule:** {DATASET_SOURCE_INFO['transaction_definition']}
            """
        )

    with col2:
        schema_df = pd.DataFrame(
            [
                {
                    "Column": col,
                    "Data Type": str(raw_df[col].dtype),
                    "Description": DATASET_SOURCE_INFO["columns"].get(col, "Dataset field"),
                }
                for col in raw_df.columns
            ]
        )
        st.markdown("**Column Structure**")
        st.dataframe(schema_df, use_container_width=True, hide_index=True)

    m1, m2, m3, m4 = st.columns(4)
    with m1:
        render_kpi_card("Raw Records", f"{report.raw_rows:,}")
    with m2:
        render_kpi_card("Raw Columns", f"{report.raw_columns}")
    with m3:
        render_kpi_card("Unique Customers", f"{report.unique_customers:,}")
    with m4:
        render_kpi_card("Unique Items", f"{report.unique_products:,}")

    st.markdown("#### Raw Dataset Preview (First 20 Rows)")
    st.dataframe(raw_df.head(20), use_container_width=True)

    st.markdown("#### Sample Cleaned Transaction Baskets")
    sample_baskets = (
        cleaned_df.groupby("Transaction_ID")["itemDescription"]
        .apply(lambda items: ", ".join(items))
        .reset_index()
        .rename(columns={"itemDescription": "Basket_Items"})
        .head(15)
    )
    st.dataframe(sample_baskets, use_container_width=True, hide_index=True)


# ---------------------------------------------------------------------------
# PAGE 3: DATA CLEANING
# ---------------------------------------------------------------------------
elif selected_page == "3. Data Cleaning":
    st.subheader("Data Cleaning & Apriori Matrix Preparation")

    c1, c2, c3, c4 = st.columns(4)
    with c1:
        render_kpi_card("Raw Rows", f"{report.raw_rows:,}")
    with c2:
        render_kpi_card("Null / Invalid Removed", f"{report.null_rows_removed + report.blank_items_removed:,}")
    with c3:
        render_kpi_card("Duplicates Removed", f"{report.duplicate_rows_removed:,}")
    with c4:
        render_kpi_card("Cleaned Rows", f"{report.cleaned_rows:,}")

    col_a, col_b = st.columns(2)
    with col_a:
        st.markdown("#### Missing Values Audit (Before vs. After)")
        audit_rows = []
        for col in ["Member_number", "Date", "itemDescription"]:
            audit_rows.append(
                {
                    "Column": col,
                    "Missing Before": report.missing_values_before.get(col, 0),
                    "Missing After": report.missing_values_after.get(col, 0),
                }
            )
        st.dataframe(pd.DataFrame(audit_rows), use_container_width=True, hide_index=True)

    with col_b:
        st.markdown("#### Cleaning Pipeline Summary")
        summary_table = pd.DataFrame(
            list(report.to_dict().items()), columns=["Pipeline Metric", "Value"]
        )
        st.dataframe(summary_table, use_container_width=True, hide_index=True)

    st.markdown(
        """
        <div class="insight-box">
            <h4>Why Duplicate Basket-Item Removal Matters for Apriori</h4>
            <p>In the raw dataset, <b>{dup}</b> rows represent the same customer buying the same item more than once on the same date (or duplicate log lines). Because Apriori models <b>binary co-occurrence</b> (whether an item is present or absent in a basket), deduplicating on <code>(Transaction_ID, itemDescription)</code> guarantees each product is counted at most once per basket before one-hot encoding.</p>
        </div>
        """.format(dup=f"{report.duplicate_rows_removed:,}"),
        unsafe_allow_html=True,
    )

    st.markdown("#### One-Hot Encoded Transaction Matrix Preview (First 10 Baskets x Top 12 Items)")
    top12_cols = eda["product_frequency"].head(12)["Product"].tolist()
    available_cols = [c for c in top12_cols if c in encoded_df.columns]
    st.dataframe(encoded_df[available_cols].head(10), use_container_width=True)


# ---------------------------------------------------------------------------
# PAGE 4: EXPLORATORY DATA ANALYSIS
# ---------------------------------------------------------------------------
elif selected_page == "4. Exploratory Data Analysis":
    st.subheader("Exploratory Data Analysis (EDA)")

    k1, k2, k3, k4 = st.columns(4)
    with k1:
        render_kpi_card("Total Transactions", f"{kpis['total_transactions']:,}")
    with k2:
        render_kpi_card("Unique Products", f"{kpis['total_unique_products']:,}")
    with k3:
        render_kpi_card(
            "Top Product",
            kpis["top_product"].title(),
            f"{kpis['top_product_count']:,} baskets ({kpis['top_product_count']/kpis['total_transactions']*100:.2f}%)",
        )
    with k4:
        render_kpi_card(
            "Multi-Item Baskets",
            f"{kpis['multi_item_pct']:.2f}%",
            f"{kpis['multi_item_baskets']:,} baskets have 2+ items",
        )

    top_n = st.slider("Number of Top Products / Pairs to Display", 5, 30, 15)

    tab1, tab2, tab3, tab4 = st.tabs(
        ["Product Frequency", "Basket Size Distribution", "Temporal Trends", "Popular Combinations"]
    )

    with tab1:
        prod_df = eda["product_frequency"]
        search_prod = st.text_input("Search Product Name", placeholder="e.g., milk, yogurt, rolls")
        if search_prod.strip():
            prod_view = prod_df[
                prod_df["Product"].str.contains(search_prod.strip().lower(), regex=False)
            ]
        else:
            prod_view = prod_df.head(top_n)

        fig_top = px.bar(
            prod_view.head(top_n).sort_values("Purchase_Count"),
            x="Purchase_Count",
            y="Product",
            orientation="h",
            text="Transaction_Pct",
            color="Purchase_Count",
            color_continuous_scale="Blues",
            title=f"Most Frequently Purchased Products (Top {min(top_n, len(prod_view))})",
        )
        fig_top.update_traces(texttemplate="%{text:.2f}%", textposition="outside")
        fig_top.update_layout(
            height=480,
            coloraxis_showscale=False,
            margin=dict(l=10, r=20, t=45, b=20),
            yaxis=dict(automargin=True),
        )
        st.plotly_chart(fig_top, use_container_width=True)
        st.dataframe(prod_view, use_container_width=True, hide_index=True)

    with tab2:
        dist_df = eda["basket_size_distribution"]
        fig_dist = px.bar(
            dist_df,
            x="Items_Per_Basket",
            y="Transaction_Count",
            text="Transaction_Count",
            color="Transaction_Count",
            color_continuous_scale="Teal",
            title="Number of Unique Items per Shopping Basket",
        )
        fig_dist.update_layout(height=430, coloraxis_showscale=False)
        st.plotly_chart(fig_dist, use_container_width=True)
        st.dataframe(dist_df, use_container_width=True, hide_index=True)

    with tab3:
        t1, t2 = st.columns(2)
        with t1:
            fig_m = px.line(
                eda["monthly_trend"],
                x="Month",
                y="Transactions",
                markers=True,
                title="Monthly Transaction Volume",
            )
            fig_m.update_layout(height=400)
            st.plotly_chart(fig_m, use_container_width=True)
        with t2:
            fig_w = px.bar(
                eda["weekday_trend"],
                x="Day_of_Week",
                y="Transactions",
                color="Transactions",
                color_continuous_scale="Viridis",
                title="Transactions by Day of Week",
            )
            fig_w.update_layout(height=400, coloraxis_showscale=False)
            st.plotly_chart(fig_w, use_container_width=True)

    with tab4:
        pairs_df = eda["top_pairs"].head(top_n)
        fig_pairs = px.bar(
            pairs_df.sort_values("Co_Occurrence_Count"),
            x="Co_Occurrence_Count",
            y="Pair_Label",
            orientation="h",
            text="Support_Pct",
            color="Co_Occurrence_Count",
            color_continuous_scale="Mint",
            title=f"Top {min(top_n, len(pairs_df))} Co-Occurring Product Pairs",
        )
        fig_pairs.update_traces(texttemplate="%{text:.2f}%", textposition="outside")
        fig_pairs.update_layout(
            height=480,
            coloraxis_showscale=False,
            margin=dict(l=10, r=20, t=45, b=20),
            yaxis=dict(automargin=True),
        )
        st.plotly_chart(fig_pairs, use_container_width=True)
        st.dataframe(eda["top_pairs"], use_container_width=True, hide_index=True)


# ---------------------------------------------------------------------------
# PAGE 5: FREQUENT ITEMSETS
# ---------------------------------------------------------------------------
elif selected_page == "5. Frequent Itemsets":
    st.subheader("Frequent Itemsets Discovered by Apriori")

    if freq_itemsets.empty:
        st.warning("No frequent itemsets found. Lower the Minimum Support slider in the sidebar.")
    else:
        f1, f2, f3 = st.columns(3)
        with f1:
            render_kpi_card("Total Frequent Itemsets", f"{len(freq_itemsets):,}")
        with f2:
            single_cnt = int((freq_itemsets["length"] == 1).sum())
            render_kpi_card("Single-Item Sets (k=1)", f"{single_cnt:,}")
        with f3:
            multi_cnt = int((freq_itemsets["length"] >= 2).sum())
            render_kpi_card("Multi-Item Sets (k>=2)", f"{multi_cnt:,}")

        col_f1, col_f2 = st.columns([1, 2])
        with col_f1:
            lengths = sorted(freq_itemsets["length"].unique().tolist())
            selected_lengths = st.multiselect(
                "Filter by Itemset Length", lengths, default=lengths
            )
        with col_f2:
            item_search = st.text_input(
                "Search Product in Itemsets", placeholder="e.g., whole milk, sausage"
            )

        filtered_fi = freq_itemsets[freq_itemsets["length"].isin(selected_lengths)].copy()
        if item_search.strip():
            q = item_search.strip().lower()
            filtered_fi = filtered_fi[
                filtered_fi["itemset_str"].str.lower().str.contains(q, regex=False)
            ]

        multi_view = filtered_fi[filtered_fi["length"] >= 2].head(15)
        if not multi_view.empty:
            fig_fi = px.bar(
                multi_view.sort_values("support_pct"),
                x="support_pct",
                y="itemset_str",
                orientation="h",
                color="length",
                title="Top Multi-Item Frequent Combinations by Support (%)",
                labels={"support_pct": "Support (%)", "itemset_str": "Itemset"},
            )
            fig_fi.update_layout(
                height=450,
                margin=dict(l=10, r=20, t=45, b=20),
                yaxis=dict(automargin=True),
            )
            st.plotly_chart(fig_fi, use_container_width=True)

        display_fi = filtered_fi[["itemset_str", "length", "support", "support_pct"]].rename(
            columns={
                "itemset_str": "Itemset",
                "length": "Items Count",
                "support": "Support",
                "support_pct": "Support (%)",
            }
        )
        st.dataframe(display_fi, use_container_width=True, hide_index=True)

        csv_fi = display_fi.to_csv(index=False).encode("utf-8")
        st.download_button(
            label="⬇️ Download Frequent Itemsets (CSV)",
            data=csv_fi,
            file_name="frequent_itemsets.csv",
            mime="text/csv",
        )


# ---------------------------------------------------------------------------
# PAGE 6: ASSOCIATION RULES
# ---------------------------------------------------------------------------
elif selected_page == "6. Association Rules":
    st.subheader("Association Rules & Interactive Product Recommender")

    with st.expander("📘 How to Read Apriori Metrics (Support, Confidence, Lift)", expanded=False):
        st.markdown(
            """
            - **Support(A → B)** = `P(A ∩ B)`: Share of all baskets containing both A and B.
            - **Confidence(A → B)** = `P(B | A) = Support(A ∪ B) / Support(A)`: Probability that a customer buys B given they already bought A.
            - **Lift(A → B)** = `Confidence(A → B) / Support(B)`: How many times more likely A and B are bought together compared to independent random purchases. `Lift > 1` means a positive association!
            """
        )

    if rules_df.empty:
        st.warning("No association rules generated at the current thresholds. Try lowering Minimum Support or Minimum Confidence.")
    else:
        r1, r2, r3, r4 = st.columns(4)
        with r1:
            render_kpi_card("Generated Rules", f"{len(rules_df):,}")
        with r2:
            render_kpi_card("Max Lift", f"{rules_df['lift'].max():.2f}")
        with r3:
            render_kpi_card("Max Confidence", f"{rules_df['confidence'].max() * 100:.1f}%")
        with r4:
            render_kpi_card("Avg Lift", f"{rules_df['lift'].mean():.2f}")

        # Search and sort controls
        f_col1, f_col2, f_col3 = st.columns([2, 1, 1])
        with f_col1:
            rule_search = st.text_input(
                "Search Antecedent or Consequent Product",
                placeholder="e.g., yogurt, sausage, rolls/buns",
            )
        with f_col2:
            sort_metric = st.selectbox("Sort Rules By", ["lift", "confidence", "support"], index=0)
        with f_col3:
            min_lift_local = st.number_input(
                "Filter Min Lift", min_value=0.0, max_value=10.0, value=float(min_lift), step=0.05
            )

        filtered_rules = filter_rules(
            rules_df, search_query=rule_search, min_lift=min_lift_local, sort_by=sort_metric
        )

        # Interactive Scatter & Top Bar Chart
        c_left, c_right = st.columns(2)
        with c_left:
            fig_scatter = px.scatter(
                filtered_rules,
                x="support",
                y="confidence",
                size="lift",
                color="lift",
                hover_name="rule_str",
                color_continuous_scale="YlOrRd",
                title="Support vs. Confidence (by Lift)",
            )
            fig_scatter.update_layout(
                height=420,
                margin=dict(l=10, r=10, t=45, b=20),
                coloraxis_colorbar=dict(thickness=12, len=0.75),
            )
            st.plotly_chart(fig_scatter, use_container_width=True)

        with c_right:
            top_bar = filtered_rules.head(12).sort_values(sort_metric, ascending=True)
            fig_bar = px.bar(
                top_bar,
                x=sort_metric,
                y="rule_str",
                orientation="h",
                color="lift",
                color_continuous_scale="Viridis",
                title=f"Top Rules by {sort_metric.title()}",
            )
            fig_bar.update_layout(
                height=420,
                margin=dict(l=10, r=10, t=45, b=20),
                yaxis_title="",
                yaxis=dict(automargin=True, tickfont=dict(size=10)),
                coloraxis_colorbar=dict(thickness=12, len=0.75),
            )
            st.plotly_chart(fig_bar, use_container_width=True)

        st.markdown("#### Association Rules Table")
        display_rules = filtered_rules[
            [
                "antecedents_str",
                "consequents_str",
                "support",
                "support_pct",
                "confidence",
                "confidence_pct",
                "lift",
                "leverage",
                "conviction",
            ]
        ].rename(
            columns={
                "antecedents_str": "Antecedents (If Customer Buys)",
                "consequents_str": "Consequents (Likely Also Buys)",
                "support": "Support",
                "support_pct": "Support (%)",
                "confidence": "Confidence",
                "confidence_pct": "Confidence (%)",
                "lift": "Lift",
                "leverage": "Leverage",
                "conviction": "Conviction",
            }
        )
        st.dataframe(display_rules, use_container_width=True, hide_index=True)

        csv_rules = display_rules.to_csv(index=False).encode("utf-8")
        st.download_button(
            label="⬇️ Download Association Rules (CSV)",
            data=csv_rules,
            file_name="association_rules.csv",
            mime="text/csv",
        )

        st.divider()
        st.markdown("#### 🎯 Live Product Recommendation Simulator")
        all_rule_items = sorted(
            {item for ant in rules_df["antecedents"] for item in ant}
        )
        if all_rule_items:
            picked = st.selectbox("Select an Item in Customer's Cart", all_rule_items)
            recs = recommend_products(rules_df, picked, top_k=5)
            if recs.empty:
                st.info(f"No cross-sell rules found with `{picked}` in antecedents.")
            else:
                st.dataframe(
                    recs[["rule_str", "support_pct", "confidence_pct", "lift"]].rename(
                        columns={
                            "rule_str": "Recommended Association",
                            "support_pct": "Support (%)",
                            "confidence_pct": "Confidence (%)",
                            "lift": "Lift",
                        }
                    ),
                    use_container_width=True,
                    hide_index=True,
                )


# ---------------------------------------------------------------------------
# PAGE 7: BUSINESS INSIGHTS
# ---------------------------------------------------------------------------
elif selected_page == "7. Business Insights":
    st.subheader("Actionable Retail Business Insights (Data-Backed)")

    insights = derive_business_insights(
        rules_df, freq_itemsets, kpis, eda["product_frequency"]
    )
    anchor = insights["anchor_product"]
    top_pair = insights["top_frequent_pair"]
    strong_lift = insights["strongest_lift_rule"]
    high_conf = insights["highest_confidence_rule"]

    st.info(
        f"All recommendations below are computed directly from the active dataset "
        f"({kpis['total_transactions']:,} transactions, {len(rules_df)} rules at "
        f"min_support={min_support:.4f}, min_confidence={min_confidence:.2f}, min_lift={min_lift:.2f})."
    )

    col1, col2 = st.columns(2)

    with col1:
        pair_text = (
            f"<b>{top_pair['items']}</b> co-occurs in <b>{top_pair['support_pct']:.3f}%</b> of all baskets."
            if top_pair
            else "Lower support threshold to view top multi-item pairs."
        )
        lift_text = (
            f"<b>{strong_lift['rule']}</b> achieves the highest lift of <b>{strong_lift['lift']:.2f}</b> "
            f"(confidence <b>{strong_lift['confidence']*100:.2f}%</b>)."
            if strong_lift
            else "Adjust thresholds to uncover positive-lift rules."
        )
        conf_text = (
            f"<b>{high_conf['rule']}</b> reaches <b>{high_conf['confidence']*100:.2f}%</b> confidence "
            f"(lift <b>{high_conf['lift']:.2f}</b>)."
            if high_conf
            else "Adjust thresholds to uncover high-confidence rules."
        )

        st.markdown(
            f"""
            <div class="insight-box">
                <h4>1. Store Layout & Product Placement</h4>
                <p><b>{anchor['name'].title()}</b> is the store's top anchor item, appearing in <b>{anchor['count']:,}</b> baskets ({anchor['transaction_pct']}%). Place staples like <b>{', '.join(anchor['top_5_products'][:3])}</b> along high-visibility traffic paths while positioning high-lift impulse partners such as {lift_text}</p>
            </div>
            <div class="insight-box">
                <h4>2. Cross-Selling Strategies</h4>
                <p>At checkout or online cart pages, use high-confidence triggers: {conf_text} When shoppers scan the antecedent items, prompt the consequent item as an add-on.</p>
            </div>
            <div class="insight-box">
                <h4>3. Product Bundling</h4>
                <p>Top co-occurring pair: {pair_text} Create breakfast or daily-essentials meal bundles combining frequent pairs (e.g., dairy + bakery + sausage/vegetables) to increase average basket size above <b>{kpis['avg_basket_size']:.2f}</b> items.</p>
            </div>
            """,
            unsafe_allow_html=True,
        )

    with col2:
        st.markdown(
            f"""
            <div class="insight-box">
                <h4>4. Targeted Promotional Offers</h4>
                <p>Discounting an anchor product (such as <b>{anchor['name']}</b> or <b>other vegetables</b>) draws store traffic, while pairing discounts on high-lift complements drives margin on secondary items rather than discounting everything indiscriminately.</p>
            </div>
            <div class="insight-box">
                <h4>5. E-Commerce Recommendation Systems</h4>
                <p>Use the mined rule table (<b>{len(rules_df):,}</b> rules) directly as a rule-based "Frequently Bought Together" widget in online grocery apps. Multi-item rules (e.g., <i>sausage + yogurt → whole milk</i>) power real-time cart upsells.</p>
            </div>
            <div class="insight-box">
                <h4>6. Inventory & Replenishment Planning</h4>
                <p>Synchronize reorder cycles for strongly linked items. A demand spike or promotion on <b>whole milk</b> and <b>yogurt</b> directly amplifies demand for paired items like <b>sausage</b>, <b>rolls/buns</b>, and <b>other vegetables</b>.</p>
            </div>
            """,
            unsafe_allow_html=True,
        )

    if not insights["top_rules_table"].empty:
        st.markdown("#### Top 10 Actionable Rules Supporting These Insights")
        st.dataframe(insights["top_rules_table"], use_container_width=True, hide_index=True)


# ---------------------------------------------------------------------------
# PAGE 8: CONCLUSION
# ---------------------------------------------------------------------------
elif selected_page == "8. Conclusion":
    st.subheader("Project Conclusion & Summary")

    st.markdown(
        f"""
        <div class="insight-box">
            <h4>Summary of Findings</h4>
            <ul>
                <li>Processed <b>{report.raw_rows:,}</b> raw grocery rows into <b>{report.cleaned_rows:,}</b> clean records spanning <b>{kpis['total_transactions']:,}</b> unique shopping baskets and <b>{kpis['total_unique_products']:,}</b> products.</li>
                <li>Identified <b>{kpis['top_product']}</b> ({kpis['top_product_count']:,} baskets, {kpis['top_product_count']/kpis['total_transactions']*100:.2f}%) as the single highest-demand product, with <b>{kpis['multi_item_pct']:.2f}%</b> of baskets containing two or more items.</li>
                <li>Applied the <b>Apriori Algorithm</b> via <code>mlxtend</code> at <code>min_support={min_support:.4f}</code> and <code>min_confidence={min_confidence:.2f}</code>, discovering <b>{len(freq_itemsets):,}</b> frequent itemsets and <b>{len(rules_df):,}</b> association rules with Lift &ge; {min_lift:.2f}.</li>
                <li>Delivered an interactive Streamlit dashboard with live parameter tuning, search filters, product recommendations, and CSV exports.</li>
            </ul>
        </div>
        """,
        unsafe_allow_html=True,
    )

    c1, c2 = st.columns(2)
    with c1:
        st.markdown(
            """
            <div class="insight-box">
                <h4>Limitations</h4>
                <ul>
                    <li><b>Binary Presence Only:</b> Standard Apriori ignores item quantity and product prices/profit margins.</li>
                    <li><b>Support Sensitivity:</b> Sparse retail catalogs require low minimum support thresholds, which can generate many rules if unfiltered by Lift.</li>
                    <li><b>No Sequential Order:</b> Apriori captures co-occurrence within a visit rather than purchase order across weeks.</li>
                </ul>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with c2:
        st.markdown(
            """
            <div class="insight-box">
                <h4>Future Scope</h4>
                <ul>
                    <li>Compare runtime and scalability against <b>FP-Growth</b> on multi-million-row retail datasets.</li>
                    <li>Incorporate unit prices and margins via <b>Weighted / Utility-Based Association Rule Mining</b>.</li>
                    <li>Add customer segmentation (RFM clustering) before mining segment-specific baskets.</li>
                </ul>
            </div>
            """,
            unsafe_allow_html=True,
        )
