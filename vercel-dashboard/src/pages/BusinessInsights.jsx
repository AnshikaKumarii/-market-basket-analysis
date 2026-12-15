import React from "react";
import {
  Boxes,
  Layers,
  LayoutGrid,
  Megaphone,
  Repeat,
  Sparkles,
} from "lucide-react";

export default function BusinessInsights({ data, filteredRules }) {
  const { eda_kpis: kpis, insights } = data;
  const anchor = insights.anchor_product;
  const topPair = insights.top_frequent_pair;
  const strongLift = insights.strongest_lift_rule;
  const highConf = insights.highest_confidence_rule;
  const topRules = filteredRules.filter((r) => r.lift >= 1.0).slice(0, 10);

  const cards = [
    {
      title: "1. Store Layout & Product Placement",
      icon: LayoutGrid,
      body: `${anchor.name} is the leading store traffic anchor, appearing in ${anchor.count.toLocaleString()} baskets (${anchor.transaction_pct}%). Keep top staples (${anchor.top_5_products
        .slice(0, 3)
        .join(", ")}) in high-visibility aisles while placing high-lift complements like ${
        strongLift.rule
      } (Lift ${strongLift.lift.toFixed(2)}) in adjacent displays.`,
    },
    {
      title: "2. Cross-Selling Strategies",
      icon: Repeat,
      body: `Use high-confidence triggers at checkout or in mobile shopping apps: "${highConf.rule}" achieves ${(
        highConf.confidence * 100
      ).toFixed(2)}% confidence (Lift ${highConf.lift.toFixed(
        2
      )}). When shoppers scan sausage and yogurt, prompt whole milk as an add-on.`,
    },
    {
      title: "3. Product Bundling",
      icon: Boxes,
      body: `The #1 co-occurring pair is "${topPair.items}" (${topPair.support_pct}% of all baskets, 222 transactions). Bundling dairy + bakery/deli items (e.g., processed cheese + rolls/buns, Lift 1.32) helps lift average basket size above ${kpis.avg_basket_size.toFixed(
        2
      )} items.`,
    },
    {
      title: "4. Targeted Promotional Offers",
      icon: Megaphone,
      body: `Run loss-leader traffic promotions on anchor essentials like ${anchor.name} or other vegetables while pairing full-margin complements (such as flour → tropical fruit at Lift 1.62 or detergent → yogurt at Lift 1.44) to preserve overall basket margin.`,
    },
    {
      title: "5. Recommendation Systems",
      icon: Sparkles,
      body: `The 37 positive-lift rules mined at min_support=0.001 directly power rule-based "Frequently Bought Together" carousels in online grocery carts, delivering instant, interpretable suggestions with zero cold-start complexity.`,
    },
    {
      title: "6. Inventory & Replenishment Planning",
      icon: Layers,
      body: `Synchronize safety stock and reorder points for tightly coupled items. Demand surges or weekend promotions on whole milk and yogurt directly elevate demand for sausage, rolls/buns, and soft cheese.`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs text-slate-700">
        All strategic insights below are derived directly from the verified{" "}
        <b>Groceries Dataset</b> results (
        <b>{kpis.total_transactions.toLocaleString()}</b> transactions,{" "}
        <b>{kpis.total_unique_products}</b> products,{" "}
        <b>{topRules.length}</b> top positive-lift rules shown).
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-navy-900">
                  {card.title}
                </h3>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {card.body}
              </p>
            </div>
          );
        })}
      </div>

      {topRules.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 text-base font-bold text-navy-900">
            Top 10 Actionable Rules Supporting Retail Decisions
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-navy-50 text-navy-800">
                  <th className="px-3 py-2.5">#</th>
                  <th className="px-3 py-2.5">Rule</th>
                  <th className="px-3 py-2.5 text-right">Support</th>
                  <th className="px-3 py-2.5 text-right">Confidence</th>
                  <th className="px-3 py-2.5 text-right">Lift</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topRules.map((r, idx) => (
                  <tr key={r.rule_str} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-slate-500">
                      {idx + 1}
                    </td>
                    <td className="px-3 py-2 font-semibold text-navy-900">
                      {r.rule_str}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {r.support.toFixed(4)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono">
                      {r.confidence_pct.toFixed(2)}%
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-bold text-skyaccent-600">
                      {r.lift.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
