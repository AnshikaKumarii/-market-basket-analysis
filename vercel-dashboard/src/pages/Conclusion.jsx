import React from "react";
import { AlertTriangle, CheckCircle2, Cpu, Rocket } from "lucide-react";

export default function Conclusion({ data }) {
  const { cleaning_report: clean, eda_kpis: kpis, apriori_defaults: ap } = data;

  const stack = [
    "Python 3.12",
    "Pandas & NumPy",
    "Mlxtend (Apriori)",
    "Matplotlib & Seaborn",
    "Streamlit",
    "React + Vite",
    "Tailwind CSS",
    "Recharts",
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-6 w-6 text-skyaccent-600" />
          <h3 className="text-lg font-bold text-navy-900">
            Project Summary & Key Findings
          </h3>
        </div>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-700">
          <li>
            Cleaned <b>{clean["Raw Rows"].toLocaleString()}</b> raw grocery
            transaction records (removing{" "}
            <b>{clean["Duplicate Basket-Item Rows Removed"].toLocaleString()}</b>{" "}
            duplicate basket-item entries) into{" "}
            <b>{clean["Cleaned Rows"].toLocaleString()}</b> clean records across{" "}
            <b>{kpis.total_transactions.toLocaleString()}</b> shopping baskets
            and <b>{kpis.total_unique_products}</b> products.
          </li>
          <li>
            Observed an average basket size of{" "}
            <b>{kpis.avg_basket_size.toFixed(2)} items</b>, with{" "}
            <b>{kpis.multi_item_pct.toFixed(2)}%</b> of baskets containing two
            or more distinct items.
          </li>
          <li>
            Identified <b>{kpis.top_product}</b> (
            {kpis.top_product_count.toLocaleString()} baskets, 15.79%) as the
            most frequently purchased product and{" "}
            <b>other vegetables + whole milk</b> (222 baskets, 1.484%) as the
            most frequent product pair.
          </li>
          <li>
            Applied the Apriori algorithm at{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              min_support = {ap.min_support}
            </code>{" "}
            and{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
              min_confidence = {ap.min_confidence}
            </code>
            , generating <b>{ap.total_frequent_itemsets}</b> frequent itemsets
            and <b>{ap.total_positive_lift_rules}</b> strong positive-lift
            rules led by <b>whole milk, yogurt → sausage</b> (Lift ={" "}
            <b>2.18</b>).
          </li>
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-navy-900">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            <h4 className="text-base font-bold">Limitations</h4>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-600">
            <li>
              Binary presence encoding ignores item quantities, unit prices, and
              profit margins.
            </li>
            <li>
              Sparse product catalogs require low minimum support thresholds
              (0.001), making Lift filtering essential to prune trivial rules.
            </li>
            <li>
              Apriori measures same-visit co-occurrence rather than purchase
              order across multiple weeks.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-navy-900">
            <Rocket className="h-5 w-5 text-skyaccent-600" />
            <h4 className="text-base font-bold">Future Scope</h4>
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-600">
            <li>
              Compare performance against FP-Growth on larger multi-million-row
              retail datasets.
            </li>
            <li>
              Introduce profit-weighted / utility association rule mining for
              margin-aware recommendations.
            </li>
            <li>
              Combine customer RFM segmentation with basket mining to tailor
              promotions by shopper tier.
            </li>
          </ul>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 text-navy-900">
          <Cpu className="h-5 w-5 text-navy-600" />
          <h4 className="text-base font-bold">
            Complete Project Technology Stack
          </h4>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-navy-200 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
