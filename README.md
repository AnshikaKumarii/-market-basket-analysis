# Market Basket Analytics Using Apriori Algorithm

An end-to-end **Data Analytics Academic Project** built with Python, Pandas, Mlxtend, Matplotlib, Seaborn, Plotly, and Streamlit to discover product purchasing patterns and actionable retail insights from grocery transaction data.

---

## 1. Project Objective

- Analyze retail grocery transaction logs to identify products frequently bought together.
- Apply **Association Rule Mining** using the **Apriori Algorithm** (`mlxtend`).
- Evaluate discovered rules using **Support**, **Confidence**, **Lift**, **Leverage**, and **Conviction**.
- Present findings through an interactive **8-page Streamlit Dashboard**, a **Jupyter Notebook**, high-resolution charts, and complete **DOCX/PPTX academic documentation**.

---

## 2. Dataset Information

- **Primary Dataset:** `data/groceries_dataset.csv` — Publicly available **Groceries Dataset** (Kaggle / Heeral Dedhia: `https://www.kaggle.com/datasets/heeraldedhia/groceries-dataset`).
- **Columns:**
  - `Member_number`: Unique customer identifier
  - `Date`: Purchase date (`DD-MM-YYYY`)
  - `itemDescription`: Grocery item purchased
- **Offline Fallback Dataset:** `data/sample_groceries_dataset.csv` (automatically used if `groceries_dataset.csv` is absent).

### Key Dataset Statistics (Observed Run)
- **Raw Records:** 38,765 rows (3 columns)
- **Duplicate Basket-Item Rows Removed:** 759
- **Cleaned Records:** 38,006 rows
- **Unique Customers:** 3,898
- **Unique Transactions (Baskets):** 14,963 (grouped by `Member_number` + `Date`)
- **Unique Products:** 167
- **Date Range:** `2014-01-01` to `2015-12-30`
- **Average Basket Size:** 2.54 items (Median: 2, Max: 10)

---

## 3. Project Folder Structure

```text
Market_Basket_Analytics/
│
├── app.py                              # Interactive 8-page Streamlit dashboard
├── requirements.txt                    # Python package dependencies
├── README.md                           # Project setup & usage guide
├── data/
│   ├── groceries_dataset.csv           # Main Groceries dataset (38,765 rows)
│   └── sample_groceries_dataset.csv    # Offline fallback sample dataset (1,500 rows)
├── notebooks/
│   └── market_basket_analysis.ipynb    # Executed Jupyter Notebook with full analysis
├── src/
│   ├── __init__.py
│   ├── data_preprocessing.py           # Loading, cleaning, basket grouping & encoding
│   ├── eda.py                          # EDA metrics & Matplotlib/Seaborn charts
│   ├── association_rules.py            # Apriori mining, rule filtering & business insights
│   └── run_pipeline.py                 # CLI batch runner for outputs & graphs
├── outputs/
│   ├── graphs/                         # Saved high-DPI PNG charts (EDA & Apriori)
│   └── results/                        # Exported CSV results & project_summary.json
├── documentation/
│   ├── Market_Basket_Analytics_Report.docx       # Complete 28-section academic report
│   ├── Market_Basket_Analytics_Presentation.pptx # 13-slide project presentation
│   └── Viva_Questions_and_Answers.md             # Viva preparation guide
└── screenshots/                        # Screenshots of the running Streamlit dashboard
```

---

## 4. Setup & Installation Instructions

### Prerequisites
- Python **3.10+** (tested on **Python 3.12.10**)
- `pip` package manager

### Step 1: Open Terminal in Project Folder
```powershell
cd "Market_Basket_Analytics"
```

### Step 2: Create and Activate Virtual Environment
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### Step 3: Install Dependencies
```powershell
python -m pip install -r requirements.txt
```

---

## 5. How to Run the Project

### Option A: Run the Interactive Streamlit Dashboard (Recommended)
```powershell
python -m streamlit run app.py
```
Then open the URL shown in the terminal (default: `http://localhost:8501`).

> **Note for Windows Users:** Running via `python -m streamlit run app.py` is recommended over calling `streamlit.exe` directly on systems with Windows Application Control restrictions.

### Option B: Run the Batch Analysis Pipeline (Regenerate All Charts & CSVs)
```powershell
python -m src.run_pipeline
```
This exports cleaned data, frequent itemsets, association rules, `project_summary.json` into `outputs/results/`, and 10 PNG charts into `outputs/graphs/`.

### Option C: Open the Jupyter Notebook
```powershell
python -m jupyter lab notebooks/market_basket_analysis.ipynb
```

---

## 6. Key Findings (At `min_support = 0.001`, `min_confidence = 0.10`, `Lift >= 1.0`)

- **Top Product:** `whole milk` appears in **2,363 baskets (15.79%)**, followed by `other vegetables` (1,827 / 12.21%) and `rolls/buns` (1,646 / 11.00%).
- **Most Frequent Pair:** `other vegetables + whole milk` (222 baskets, **1.484%** support).
- **Frequent Itemsets Discovered:** **750** total (**149** single-item, **601** multi-item).
- **Strong Positive-Lift Rules:** **37** rules with `Lift >= 1.0`.
- **Strongest Lift Rule:** `whole milk, yogurt -> sausage` (**Lift = 2.18**, Confidence = 13.17%, Support = 0.0015).
- **Highest Confidence Rule:** `sausage, yogurt -> whole milk` (**Confidence = 25.58%**, Lift = 1.62, Support = 0.0015).
