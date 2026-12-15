import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KpiCard from "../components/KpiCard";
import { Calendar, Percent, ShoppingBag, TrendingUp } from "lucide-react";

export default function DataAnalysis({ data }) {
  const kpis = data.eda_kpis;

  return (
    <div className="space-y-6">
      {/* EDA KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Multi-Item Baskets"
          value={`${kpis.multi_item_pct.toFixed(2)}%`}
          subtitle={`${kpis.multi_item_baskets.toLocaleString()} baskets with 2+ items`}
          icon={Percent}
        />
        <KpiCard
          title="Average Basket Size"
          value={`${kpis.avg_basket_size.toFixed(2)}`}
          subtitle={`Median: ${kpis.median_basket_size} | Range: ${kpis.min_basket_size}–${kpis.max_basket_size}`}
          icon={ShoppingBag}
          accent="sky"
        />
        <KpiCard
          title="Single-Item Baskets"
          value={kpis.single_item_baskets.toLocaleString()}
          subtitle="Only 1.37% of transactions"
          icon={TrendingUp}
          accent="indigo"
        />
        <KpiCard
          title="Months Analyzed"
          value={data.monthly_trend.length}
          subtitle="Jan 2014 – Dec 2015"
          icon={Calendar}
        />
      </div>

      {/* Basket Size Distribution + Weekday Trend */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-navy-900">
            Basket Size Distribution
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Number of unique items per shopping trip
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.basket_size_distribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="Items_Per_Basket"
                  tick={{ fontSize: 11, fill: "#475569" }}
                />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                <Tooltip
                  formatter={(v, _n, item) => [
                    `${v.toLocaleString()} baskets (${item.payload.Percentage}%)`,
                    "Transactions",
                  ]}
                />
                <Bar
                  dataKey="Transaction_Count"
                  fill="#2e86ab"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-navy-900">
            Transactions by Day of Week
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Store traffic distribution across Monday–Sunday
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weekday_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="Day_of_Week"
                  tick={{ fontSize: 11, fill: "#475569" }}
                />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                <Tooltip />
                <Bar
                  dataKey="Transactions"
                  fill="#1f4e79"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-base font-bold text-navy-900">
          Monthly Transaction & Items Sold Trend
        </h3>
        <p className="mb-4 text-xs text-slate-500">
          Monthly retail basket counts and total unique items sold
        </p>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.monthly_trend}>
              <defs>
                <linearGradient id="navyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2e86ab" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#2e86ab" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="Month"
                tick={{ fontSize: 10.5, fill: "#475569" }}
                interval={1}
              />
              <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="Transactions"
                stroke="#1f4e79"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#navyGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Co-Occurring Pairs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-navy-900">
            Top 12 Co-Occurring Product Pairs
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Most frequent 2-item combinations across all baskets
          </p>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.top_product_pairs.slice(0, 12)}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis
                  dataKey="Pair_Label"
                  type="category"
                  width={175}
                  tick={{ fontSize: 10.5, fill: "#1e293b" }}
                />
                <Tooltip
                  formatter={(v, _n, item) => [
                    `${v} baskets (${item.payload.Support_Pct}% support)`,
                    "Co-Occurrences",
                  ]}
                />
                <Bar
                  dataKey="Co_Occurrence_Count"
                  fill="#1f4e79"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-bold text-navy-900">
            Popular Product Pairs Table
          </h3>
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-navy-50 text-navy-800">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Product Pair</th>
                  <th className="px-3 py-2 text-right">Baskets</th>
                  <th className="px-3 py-2 text-right">Support (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.top_product_pairs.map((pair, idx) => (
                  <tr key={pair.Pair_Label} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2 font-medium text-slate-800">
                      {pair.Pair_Label}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-navy-800">
                      {pair.Co_Occurrence_Count}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-skyaccent-600">
                      {pair.Support_Pct.toFixed(3)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
