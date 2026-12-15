import React, { useMemo, useState } from "react";
import {
  ArrowDownUp,
  Download,
  GitBranch,
  Info,
  Search,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import KpiCard from "../components/KpiCard";
import { downloadCsv } from "../utils/csvExport";

export default function AssociationRules({
  filteredRules,
  minSupport,
  setMinSupport,
  minConfidence,
  setMinConfidence,
  minLift,
  setMinLift,
}) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("lift");
  const [sortOrder, setSortOrder] = useState("desc");

  const finalRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matched = filteredRules.filter((r) => {
      if (!q) return true;
      return (
        r.antecedents_str.toLowerCase().includes(q) ||
        r.consequents_str.toLowerCase().includes(q)
      );
    });

    return [...matched].sort((a, b) => {
      const diff = a[sortBy] - b[sortBy];
      return sortOrder === "desc" ? -diff : diff;
    });
  }, [filteredRules, search, sortBy, sortOrder]);

  const maxLift =
    finalRules.length > 0
      ? Math.max(...finalRules.map((r) => r.lift)).toFixed(2)
      : "0.00";
  const maxConf =
    finalRules.length > 0
      ? `${Math.max(...finalRules.map((r) => r.confidence_pct)).toFixed(1)}%`
      : "0.0%";
  const avgLift =
    finalRules.length > 0
      ? (
          finalRules.reduce((acc, r) => acc + r.lift, 0) / finalRules.length
        ).toFixed(2)
      : "0.00";

  const handleDownload = () => {
    downloadCsv(
      "association_rules.csv",
      [
        { key: "antecedents_str", label: "Antecedents" },
        { key: "consequents_str", label: "Consequents" },
        { key: "rule_str", label: "Rule" },
        { key: "support", label: "Support" },
        { key: "support_pct", label: "Support_Pct" },
        { key: "confidence", label: "Confidence" },
        { key: "confidence_pct", label: "Confidence_Pct" },
        { key: "lift", label: "Lift" },
        { key: "leverage", label: "Leverage" },
        { key: "conviction", label: "Conviction" },
      ],
      finalRules
    );
  };

  return (
    <div className="space-y-6">
      {/* Metric Definitions */}
      <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-slate-700">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-600" />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <p>
              <b className="text-navy-900">Support(A → B)</b> = P(A ∩ B):
              Fraction of all baskets containing both A and B.
            </p>
            <p>
              <b className="text-navy-900">Confidence(A → B)</b> = P(B | A):
              Probability of buying B given A is already in the basket.
            </p>
            <p>
              <b className="text-navy-900">Lift(A → B)</b> = Confidence /
              Support(B): Values &gt; 1.0 confirm positive co-purchase behavior.
            </p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Matching Rules"
          value={finalRules.length.toLocaleString()}
          subtitle="Passing all active filters"
          icon={GitBranch}
        />
        <KpiCard
          title="Max Lift"
          value={maxLift}
          subtitle="Strongest correlation ratio"
          icon={TrendingUp}
          accent="sky"
        />
        <KpiCard
          title="Max Confidence"
          value={maxConf}
          subtitle="Highest conditional probability"
          icon={TrendingUp}
          accent="indigo"
        />
        <KpiCard
          title="Average Lift"
          value={avgLift}
          subtitle="Mean lift of displayed rules"
          icon={GitBranch}
        />
      </div>

      {/* Inline Threshold & Filter Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-navy-900">
              <span>Minimum Support</span>
              <span className="font-mono text-skyaccent-600">
                {minSupport.toFixed(4)}
              </span>
            </div>
            <input
              type="range"
              min={0.001}
              max={0.01}
              step={0.0005}
              value={minSupport}
              onChange={(e) => setMinSupport(parseFloat(e.target.value))}
              className="w-full accent-navy-600"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-navy-900">
              <span>Minimum Confidence</span>
              <span className="font-mono text-skyaccent-600">
                {(minConfidence * 100).toFixed(0)}%
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={0.4}
              step={0.01}
              value={minConfidence}
              onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
              className="w-full accent-navy-600"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-navy-900">
              <span>Minimum Lift</span>
              <span className="font-mono text-skyaccent-600">
                {minLift.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.2}
              step={0.05}
              value={minLift}
              onChange={(e) => setMinLift(parseFloat(e.target.value))}
              className="w-full accent-navy-600"
            />
          </div>
        </div>
      </div>

      {/* Charts */}
      {finalRules.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-bold text-navy-900">
              Support vs. Confidence (Sized by Lift)
            </h3>
            <p className="mb-3 text-xs text-slate-500">
              Hover over any bubble to inspect the full rule and Lift score
            </p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    dataKey="support"
                    name="Support"
                    tick={{ fontSize: 11, fill: "#475569" }}
                  />
                  <YAxis
                    type="number"
                    dataKey="confidence"
                    name="Confidence"
                    tick={{ fontSize: 11, fill: "#475569" }}
                  />
                  <ZAxis
                    type="number"
                    dataKey="lift"
                    range={[55, 360]}
                    name="Lift"
                  />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const d = payload[0].payload;
                      return (
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md">
                          <p className="font-bold text-navy-900">{d.rule_str}</p>
                          <p className="mt-1 text-slate-600">
                            Support: <b>{d.support.toFixed(4)}</b> | Confidence:{" "}
                            <b>{d.confidence_pct}%</b> | Lift:{" "}
                            <b>{d.lift.toFixed(2)}</b>
                          </p>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={finalRules} fill="#2e86ab" fillOpacity={0.78} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-base font-bold text-navy-900">
              Top 10 Rules Ranked by {sortBy.toUpperCase()}
            </h3>
            <p className="mb-3 text-xs text-slate-500">
              Strongest rules matching your search and threshold parameters
            </p>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={finalRules.slice(0, 10)}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#475569" }} />
                  <YAxis
                    dataKey="rule_str"
                    type="category"
                    width={190}
                    tick={{ fontSize: 10.5, fill: "#1e293b" }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey={sortBy}
                    fill="#1f4e79"
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Search, Sort & CSV Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search antecedent or consequent..."
                className="w-64 rounded-lg border border-slate-300 py-1.5 pl-9 pr-3 text-sm focus:border-navy-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-navy-900 focus:border-navy-600 focus:outline-none"
              >
                <option value="lift">Lift</option>
                <option value="confidence">Confidence</option>
                <option value="support">Support</option>
              </select>
              <button
                onClick={() =>
                  setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100"
              >
                <ArrowDownUp className="h-3.5 w-3.5" />
                {sortOrder.toUpperCase()}
              </button>
            </div>
          </div>

          <button
            onClick={handleDownload}
            disabled={finalRules.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-navy-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-700 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Download Rules CSV ({finalRules.length})
          </button>
        </div>

        {finalRules.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            No association rules match the selected filters. Try lowering Min
            Lift or Min Support.
          </div>
        ) : (
          <div className="max-h-[440px] overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-navy-50 text-navy-800">
                <tr>
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">Antecedents (If Customer Buys)</th>
                  <th className="px-3 py-2.5">Consequents (Likely Also Buys)</th>
                  <th className="px-3 py-2.5 text-right">Support</th>
                  <th className="px-3 py-2.5 text-right">Confidence</th>
                  <th className="px-3 py-2.5 text-right">Lift</th>
                  <th className="px-3 py-2.5 text-right">Leverage</th>
                  <th className="px-3 py-2.5 text-right">Conviction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {finalRules.map((rule, idx) => (
                  <tr key={rule.rule_str} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2 font-semibold text-navy-900">
                      {rule.antecedents_str}
                    </td>
                    <td className="px-3 py-2 font-semibold text-skyaccent-600">
                      {rule.consequents_str}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {rule.support.toFixed(4)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {rule.confidence_pct.toFixed(2)}%
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-navy-800">
                      {rule.lift.toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-600">
                      {rule.leverage.toFixed(5)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-slate-600">
                      {rule.conviction.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
