import React, { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { downloadCsv } from "../utils/csvExport";

export default function TopProducts({ data }) {
  const [search, setSearch] = useState("");
  const [topN, setTopN] = useState(10);

  const top10 = data.product_frequency.slice(0, 10);
  const topPareto = data.product_frequency.slice(0, 20);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.product_frequency;
    return data.product_frequency.filter((item) =>
      item.Product.toLowerCase().includes(q)
    );
  }, [data.product_frequency, search]);

  const handleDownload = () => {
    downloadCsv(
      "product_frequency.csv",
      [
        { key: "Product", label: "Product" },
        { key: "Purchase_Count", label: "Purchase_Count" },
        { key: "Transaction_Pct", label: "Transaction_Pct" },
        { key: "Share_of_Items_Pct", label: "Share_of_Items_Pct" },
        { key: "Cumulative_Share_Pct", label: "Cumulative_Share_Pct" },
      ],
      filteredProducts
    );
  };

  return (
    <div className="space-y-6">
      {/* Top 10 Ranked Spotlight Strip */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-navy-900">
              Top 10 Purchased Products Spotlight
            </h3>
            <p className="text-xs text-slate-500">
              The top 10 products together account for{" "}
              <b>{top10[top10.length - 1].Cumulative_Share_Pct}%</b> of all item
              purchases across 167 SKUs
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-slate-600">Chart Top N:</span>
            {[10, 15, 25].map((n) => (
              <button
                key={n}
                onClick={() => setTopN(n)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  topN === n
                    ? "bg-navy-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {top10.map((p, idx) => (
            <div
              key={p.Product}
              className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
            >
              <span className="inline-block rounded bg-navy-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                #{idx + 1}
              </span>
              <p className="mt-1.5 truncate text-sm font-bold capitalize text-navy-900">
                {p.Product}
              </p>
              <p className="text-xs text-slate-600">
                <b>{p.Purchase_Count.toLocaleString()}</b> baskets (
                {p.Transaction_Pct}%)
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts: Frequency Bar + Pareto Curve */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-bold text-navy-900">
            Top {topN} Products by Transaction Count
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.product_frequency.slice(0, topN)}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis
                  dataKey="Product"
                  type="category"
                  width={125}
                  tick={{ fontSize: 10.5, fill: "#1e293b" }}
                />
                <Tooltip
                  formatter={(v, _n, item) => [
                    `${v.toLocaleString()} baskets (${item.payload.Transaction_Pct}%)`,
                    "Purchases",
                  ]}
                />
                <Bar dataKey="Purchase_Count" radius={[0, 6, 6, 0]}>
                  {data.product_frequency.slice(0, topN).map((_, i) => (
                    <Cell
                      key={i}
                      fill={i < 3 ? "#1f4e79" : "#2e86ab"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-bold text-navy-900">
            Product Frequency & Cumulative Pareto (Top 20)
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={topPareto}
                margin={{ top: 8, right: 12, left: 0, bottom: 32 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="Product"
                  angle={-35}
                  textAnchor="end"
                  interval={0}
                  height={62}
                  tick={{ fontSize: 9.5, fill: "#475569" }}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 10.5, fill: "#475569" }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  tick={{ fontSize: 10.5, fill: "#1f4e79" }}
                />
                <Tooltip />
                <Bar
                  yAxisId="left"
                  dataKey="Purchase_Count"
                  fill="#93c5fd"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="Cumulative_Share_Pct"
                  stroke="#1f4e79"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Searchable Full Catalog Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-bold text-navy-900">
            All Product Frequencies ({filteredProducts.length} /{" "}
            {data.product_frequency.length})
          </h3>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product..."
                className="rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-700"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV
            </button>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-navy-50 text-navy-800">
              <tr>
                <th className="px-3 py-2.5">Rank</th>
                <th className="px-3 py-2.5">Product</th>
                <th className="px-3 py-2.5 text-right">Purchase Count</th>
                <th className="px-3 py-2.5 text-right">% of Transactions</th>
                <th className="px-3 py-2.5 text-right">Share of Items (%)</th>
                <th className="px-3 py-2.5 text-right">Cumulative (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((item, idx) => (
                <tr key={item.Product} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-mono text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="px-3 py-2 font-semibold capitalize text-slate-800">
                    {item.Product}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-navy-900">
                    {item.Purchase_Count.toLocaleString()}
                  </td>
                  <td className="px-3 py-2 text-right font-mono">
                    {item.Transaction_Pct.toFixed(2)}%
                  </td>
                  <td className="px-3 py-2 text-right font-mono">
                    {item.Share_of_Items_Pct.toFixed(2)}%
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-skyaccent-600">
                    {item.Cumulative_Share_Pct.toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
