import React, { useMemo, useState } from "react";
import { Download, Layers, Package, Search } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KpiCard from "../components/KpiCard";
import { downloadCsv } from "../utils/csvExport";

export default function FrequentItemsets({ filteredItemsets, minSupport }) {
  const [lengthFilter, setLengthFilter] = useState("all");
  const [search, setSearch] = useState("");

  const displayed = useMemo(() => {
    const q = search.trim().toLowerCase();
    return filteredItemsets.filter((fi) => {
      if (lengthFilter !== "all" && fi.length !== Number(lengthFilter)) {
        return false;
      }
      if (q && !fi.itemset.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [filteredItemsets, lengthFilter, search]);

  const singleCount = filteredItemsets.filter((x) => x.length === 1).length;
  const multiCount = filteredItemsets.filter((x) => x.length >= 2).length;
  const topMulti = displayed.filter((x) => x.length >= 2).slice(0, 15);

  const handleDownload = () => {
    downloadCsv(
      "frequent_itemsets.csv",
      [
        { key: "itemset", label: "Itemset" },
        { key: "length", label: "Items_Count" },
        { key: "support", label: "Support" },
        { key: "support_pct", label: "Support_Pct" },
      ],
      displayed
    );
  };

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard
          title="Total Frequent Itemsets"
          value={filteredItemsets.length.toLocaleString()}
          subtitle={`At Min Support ≥ ${minSupport.toFixed(4)}`}
          icon={Layers}
        />
        <KpiCard
          title="Single-Item Sets (k = 1)"
          value={singleCount.toLocaleString()}
          subtitle="Individual qualifying items"
          icon={Package}
          accent="sky"
        />
        <KpiCard
          title="Multi-Item Sets (k ≥ 2)"
          value={multiCount.toLocaleString()}
          subtitle="Co-occurring combinations"
          icon={Layers}
          accent="indigo"
        />
      </div>

      {/* Multi-Item Chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-navy-900">
              Top Multi-Item Frequent Combinations (Support %)
            </h3>
            <p className="text-xs text-slate-500">
              Frequent itemsets containing 2 or more products
            </p>
          </div>
        </div>

        {topMulti.length === 0 ? (
          <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
            No multi-item frequent itemsets match the current filters.
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topMulti}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: "#475569" }}
                  unit="%"
                />
                <YAxis
                  dataKey="itemset"
                  type="category"
                  width={185}
                  tick={{ fontSize: 10.5, fill: "#1e293b" }}
                />
                <Tooltip
                  formatter={(v, _n, item) => [
                    `${v}% (support ${item.payload.support.toFixed(4)})`,
                    "Support",
                  ]}
                />
                <Bar
                  dataKey="support_pct"
                  fill="#2e86ab"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Filterable Table + CSV Export */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Itemset Size:
            </span>
            {["all", "1", "2", "3"].map((len) => (
              <button
                key={len}
                onClick={() => setLengthFilter(len)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  lengthFilter === len
                    ? "bg-navy-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {len === "all" ? "All" : `k = ${len}`}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by product..."
                className="rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-lg bg-navy-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-700"
            >
              <Download className="h-3.5 w-3.5" />
              Download CSV ({displayed.length})
            </button>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-navy-50 text-navy-800">
              <tr>
                <th className="px-3 py-2.5">#</th>
                <th className="px-3 py-2.5">Frequent Itemset</th>
                <th className="px-3 py-2.5 text-center">Size (k)</th>
                <th className="px-3 py-2.5 text-right">Support</th>
                <th className="px-3 py-2.5 text-right">Support (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayed.slice(0, 200).map((fi, idx) => (
                <tr key={fi.itemset} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-mono text-slate-500">
                    {idx + 1}
                  </td>
                  <td className="px-3 py-2 font-semibold text-slate-800">
                    {fi.itemset}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <span className="inline-flex rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-navy-700">
                      {fi.length}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono">
                    {fi.support.toFixed(4)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-skyaccent-600">
                    {fi.support_pct.toFixed(3)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {displayed.length > 200 && (
            <p className="mt-2 text-center text-xs text-slate-500">
              Showing first 200 of {displayed.length} matching itemsets. Use
              Download CSV for the full table.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
