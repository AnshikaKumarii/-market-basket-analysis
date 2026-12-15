import React from "react";
import {
  GitBranch,
  Package,
  ShoppingBag,
  ShoppingCart,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import KpiCard from "../components/KpiCard";

export default function HomeDashboard({
  data,
  filteredRules,
  filteredItemsets,
  onNavigate,
}) {
  const kpis = data.eda_kpis;
  const top10 = data.product_frequency.slice(0, 10);
  const topRules = filteredRules.slice(0, 8);

  return (
    <div className="space-y-6">
      {/* 5 Required KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard
          title="Total Transactions"
          value={kpis.total_transactions.toLocaleString()}
          subtitle="Grouped customer baskets"
          icon={ShoppingCart}
          accent="navy"
        />
        <KpiCard
          title="Unique Products"
          value={kpis.total_unique_products.toLocaleString()}
          subtitle={`${kpis.total_item_purchases.toLocaleString()} line items`}
          icon={Package}
          accent="sky"
        />
        <KpiCard
          title="Unique Customers"
          value={kpis.total_customers.toLocaleString()}
          subtitle="Distinct retail shoppers"
          icon={Users}
          accent="indigo"
        />
        <KpiCard
          title="Avg Basket Size"
          value={`${kpis.avg_basket_size.toFixed(2)} items`}
          subtitle={`Median: ${kpis.median_basket_size} | Max: ${kpis.max_basket_size}`}
          icon={ShoppingBag}
          accent="navy"
        />
        <KpiCard
          title="Association Rules"
          value={filteredRules.length.toLocaleString()}
          subtitle={`From ${filteredItemsets.length.toLocaleString()} itemsets`}
          icon={GitBranch}
          accent="sky"
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-900">
                Top 10 Most Purchased Products
              </h3>
              <p className="text-xs text-slate-500">
                Ranked by number of baskets containing each item
              </p>
            </div>
            <button
              onClick={() => onNavigate("top-products")}
              className="rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-600 hover:bg-navy-100"
            >
              View All 167
            </button>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={top10}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#475569" }} />
                <YAxis
                  dataKey="Product"
                  type="category"
                  width={120}
                  tick={{ fontSize: 11, fill: "#1e293b" }}
                />
                <Tooltip
                  formatter={(value, _name, item) => [
                    `${value.toLocaleString()} baskets (${item.payload.Transaction_Pct}%)`,
                    "Purchases",
                  ]}
                />
                <Bar dataKey="Purchase_Count" radius={[0, 6, 6, 0]}>
                  {top10.map((_, idx) => (
                    <Cell
                      key={idx}
                      fill={idx < 3 ? "#1f4e79" : "#2e86ab"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-900">
                Top Association Rules by Lift
              </h3>
              <p className="text-xs text-slate-500">
                Strongest product combinations at active thresholds
              </p>
            </div>
            <button
              onClick={() => onNavigate("rules")}
              className="rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-600 hover:bg-navy-100"
            >
              Explore Rules
            </button>
          </div>

          {topRules.length === 0 ? (
            <div className="flex h-80 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              No rules match the current sidebar thresholds. Lower Min Support,
              Min Confidence, or Min Lift to display rules.
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topRules}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    domain={[0, "auto"]}
                    tick={{ fontSize: 11, fill: "#475569" }}
                  />
                  <YAxis
                    dataKey="rule_str"
                    type="category"
                    width={185}
                    tick={{ fontSize: 10.5, fill: "#1e293b" }}
                  />
                  <Tooltip
                    formatter={(val, _n, item) => [
                      `Lift ${Number(val).toFixed(2)} | Conf ${item.payload.confidence_pct}%`,
                      "Association",
                    ]}
                  />
                  <Bar dataKey="lift" fill="#1f4e79" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Trend + Academic Pipeline Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-navy-900">
                Monthly Transaction Volume (2014–2015)
              </h3>
              <p className="text-xs text-slate-500">
                24-month basket trend across {kpis.total_transactions.toLocaleString()} transactions
              </p>
            </div>
            <button
              onClick={() => onNavigate("analysis")}
              className="rounded-lg bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-600 hover:bg-navy-100"
            >
              Full EDA
            </button>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthly_trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="Month"
                  tick={{ fontSize: 10, fill: "#475569" }}
                  interval={2}
                />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="Transactions"
                  stroke="#1f4e79"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#2e86ab" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h4 className="text-sm font-bold text-navy-900">
              Top Anchor Product
            </h4>
            <p className="mt-1 text-lg font-bold capitalize text-skyaccent-600">
              {kpis.top_product}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Appears in <b>{kpis.top_product_count.toLocaleString()}</b> baskets (
              <b>
                {((kpis.top_product_count / kpis.total_transactions) * 100).toFixed(
                  2
                )}
                %
              </b>{" "}
              of all transactions).
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h4 className="text-sm font-bold text-navy-900">
              Strongest Lift Discovery
            </h4>
            <p className="mt-1 text-sm font-semibold text-navy-800">
              {data.insights.strongest_lift_rule.rule}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Lift: <b>{data.insights.strongest_lift_rule.lift.toFixed(2)}</b> |
              Confidence:{" "}
              <b>{(data.insights.strongest_lift_rule.confidence * 100).toFixed(2)}%</b>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-navy-800 p-4 text-white shadow-sm">
            <h4 className="text-sm font-bold">Try Live Recommendations</h4>
            <p className="mt-1 text-xs text-sky-100">
              Select any product to inspect Apriori cross-sell suggestions.
            </p>
            <button
              onClick={() => onNavigate("recommender")}
              className="mt-3 rounded-lg bg-skyaccent-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-skyaccent-600"
            >
              Open Product Recommender →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
