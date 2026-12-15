import React from "react";
import { CheckCircle, Database, ExternalLink, Layers, ShieldCheck } from "lucide-react";
import KpiCard from "../components/KpiCard";

export default function DatasetOverview({ data }) {
  const { dataset_metadata: meta, cleaning_report: clean, apriori_sensitivity } = data;

  const cleaningRows = [
    ["Dataset Label", clean["Dataset Used"]],
    ["Raw Transaction Rows", clean["Raw Rows"].toLocaleString()],
    ["Raw Columns", String(clean["Raw Columns"])],
    ["Null / Blank Rows Removed", String(clean["Null Rows Removed"] + clean["Blank Item Rows Removed"])],
    ["Duplicate Basket-Item Rows Removed", clean["Duplicate Basket-Item Rows Removed"].toLocaleString()],
    ["Cleaned Records Used for Mining", clean["Cleaned Rows"].toLocaleString()],
    ["Unique Retail Customers", clean["Unique Customers"].toLocaleString()],
    ["Unique Shopping Baskets (Transactions)", clean["Unique Transactions (Baskets)"].toLocaleString()],
    ["Unique Grocery Products", clean["Unique Products"].toLocaleString()],
    ["Observation Date Range", clean["Date Range"]],
  ];

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Raw Records"
          value={clean["Raw Rows"].toLocaleString()}
          subtitle="Original CSV line items"
          icon={Database}
        />
        <KpiCard
          title="Duplicates Removed"
          value={clean["Duplicate Basket-Item Rows Removed"].toLocaleString()}
          subtitle="Ensures binary basket presence"
          icon={ShieldCheck}
          accent="sky"
        />
        <KpiCard
          title="Cleaned Records"
          value={clean["Cleaned Rows"].toLocaleString()}
          subtitle="Zero missing values"
          icon={CheckCircle}
          accent="indigo"
        />
        <KpiCard
          title="Encoded Matrix"
          value={`${clean["Unique Transactions (Baskets)"].toLocaleString()} × ${clean["Unique Products"]}`}
          subtitle="Boolean one-hot matrix"
          icon={Layers}
        />
      </div>

      {/* Metadata + Column Schema */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-navy-900">
            Dataset Source & Structure
          </h3>
          <div className="mt-4 space-y-3 text-sm text-slate-700">
            <p>
              <span className="font-semibold text-navy-900">Name:</span>{" "}
              {meta.name}
            </p>
            <p>
              <span className="font-semibold text-navy-900">Source:</span>{" "}
              {meta.source}
            </p>
            <p>
              <span className="font-semibold text-navy-900">Reference:</span>{" "}
              <a
                href={meta.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-skyaccent-600 hover:underline"
              >
                Kaggle Groceries Dataset
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </p>
            <div className="rounded-lg border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-slate-700">
              <p className="font-semibold text-navy-900">
                Privacy & Public Deployment Note
              </p>
              <p className="mt-1">{meta.transaction_grouping}</p>
              <p className="mt-1">
                For public deployment on Vercel, only aggregated statistics,
                product frequencies, frequent itemsets, and association rules are
                served—no customer IDs or individual receipts are exposed.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-bold text-navy-900">
            Original Dataset Schema
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-50 text-xs uppercase text-navy-800">
                  <th className="px-3 py-2.5">Column</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {meta.columns.map((col) => (
                  <tr key={col.name} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono text-xs font-semibold text-navy-700">
                      {col.name}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {col.type}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-700">
                      {col.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Cleaning Audit & Apriori Threshold Sensitivity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-bold text-navy-900">
            Data Cleaning Pipeline Report
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-50 text-xs uppercase text-navy-800">
                  <th className="px-3 py-2">Pipeline Step / Metric</th>
                  <th className="px-3 py-2 text-right">Observed Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cleaningRows.map(([k, v]) => (
                  <tr key={k} className="hover:bg-slate-50">
                    <td className="px-3 py-2 text-xs font-medium text-slate-700">
                      {k}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-xs font-semibold text-navy-900">
                      {v}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-1 text-base font-bold text-navy-900">
            Apriori Threshold Sensitivity Analysis
          </h3>
          <p className="mb-3 text-xs text-slate-500">
            Comparison of discovered patterns across support levels (Confidence ≥ 0.10, Lift ≥ 1.0)
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-50 text-xs uppercase text-navy-800">
                  <th className="px-3 py-2">Min Support</th>
                  <th className="px-3 py-2 text-right">Total Itemsets</th>
                  <th className="px-3 py-2 text-right">Multi-Item Sets</th>
                  <th className="px-3 py-2 text-right">Positive-Lift Rules</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {apriori_sensitivity.map((row) => (
                  <tr
                    key={row.min_support}
                    className={
                      row.min_support === 0.001
                        ? "bg-sky-50 font-semibold"
                        : "hover:bg-slate-50"
                    }
                  >
                    <td className="px-3 py-2.5 font-mono text-xs text-navy-800">
                      {row.min_support.toFixed(3)} ({(row.min_support * 100).toFixed(2)}%)
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs">
                      {row.total_itemsets}
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs">
                      {row.multi_itemsets}
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs text-skyaccent-600">
                      {row.positive_lift_rules}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-600">
            Because the catalog spans <b>167</b> items with an average basket
            size of <b>2.54</b> items, <code className="rounded bg-slate-100 px-1 py-0.5">min_support = 0.001</code>{" "}
            (~15 baskets) surfaces <b>37</b> strong positive-lift rules without
            dropping meaningful multi-item patterns.
          </p>
        </div>
      </div>
    </div>
  );
}
