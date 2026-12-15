import React, { useMemo, useState } from "react";
import { ArrowRight, ShoppingCart, Sparkles } from "lucide-react";

export default function ProductRecommender({ data }) {
  // Collect all products appearing in antecedents of positive-lift rules first
  const ruleAntecedentItems = useMemo(() => {
    const set = new Set();
    data.association_rules.forEach((r) => {
      if (r.lift >= 1.0) {
        r.antecedents.forEach((item) => set.add(item));
      }
    });
    return Array.from(set).sort();
  }, [data.association_rules]);

  const allProducts = useMemo(
    () => data.product_frequency.map((p) => p.Product),
    [data.product_frequency]
  );

  const [selectedProduct, setSelectedProduct] = useState(
    ruleAntecedentItems.includes("sausage")
      ? "sausage"
      : ruleAntecedentItems[0] || "whole milk"
  );

  const directRules = useMemo(() => {
    return data.association_rules
      .filter((r) => r.antecedents.includes(selectedProduct))
      .sort((a, b) => b.lift - a.lift || b.confidence - a.confidence);
  }, [data.association_rules, selectedProduct]);

  const positiveRules = directRules.filter((r) => r.lift >= 1.0);

  const pairFallbacks = useMemo(() => {
    return data.top_product_pairs.filter(
      (p) =>
        p.Product_A === selectedProduct || p.Product_B === selectedProduct
    );
  }, [data.top_product_pairs, selectedProduct]);

  const quickPicks = [
    "sausage",
    "yogurt",
    "whole milk",
    "rolls/buns",
    "processed cheese",
    "soft cheese",
    "flour",
    "frankfurter",
  ].filter((item) => allProducts.includes(item));

  return (
    <div className="space-y-6">
      {/* Selector Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-navy-800">
              <Sparkles className="h-5 w-5 text-skyaccent-500" />
              <h3 className="text-lg font-bold">
                Live Basket Recommendation Engine
              </h3>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Select a product currently in the shopper&apos;s cart to inspect
              data-backed cross-sell recommendations mined from the Apriori rules.
            </p>
          </div>

          <div className="w-full md:w-80">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              Select Product in Cart
            </label>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy-900 shadow-sm focus:border-navy-600 focus:outline-none"
            >
              <optgroup label="Products with Positive-Lift Rules">
                {ruleAntecedentItems.map((item) => (
                  <option key={`rule-${item}`} value={item}>
                    {item}
                  </option>
                ))}
              </optgroup>
              <optgroup label="All Catalog Products">
                {allProducts
                  .filter((p) => !ruleAntecedentItems.includes(p))
                  .map((item) => (
                    <option key={`all-${item}`} value={item}>
                      {item}
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>
        </div>

        {/* Quick Picks */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">
            Quick Picks:
          </span>
          {quickPicks.map((item) => (
            <button
              key={item}
              onClick={() => setSelectedProduct(item)}
              className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
                selectedProduct === item
                  ? "bg-navy-600 text-white shadow-sm"
                  : "bg-navy-50 text-navy-700 hover:bg-navy-100"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendations Display */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <ShoppingCart className="h-5 w-5 text-navy-600" />
          <h4 className="text-base font-bold text-navy-900">
            Recommended Add-Ons for{" "}
            <span className="capitalize text-skyaccent-600">
              {selectedProduct}
            </span>
          </h4>
        </div>

        {positiveRules.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {positiveRules.map((rule) => (
              <div
                key={rule.rule_str}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 transition hover:border-skyaccent-500 hover:bg-white hover:shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-navy-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Lift {rule.lift.toFixed(2)}
                  </span>
                  <span className="text-xs font-semibold text-skyaccent-600">
                    {rule.confidence_pct.toFixed(1)}% Confidence
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2 text-sm font-bold text-navy-900">
                  <span className="truncate">{rule.antecedents_str}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-skyaccent-500" />
                  <span className="capitalize text-skyaccent-600">
                    {rule.consequents_str}
                  </span>
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[11px] text-slate-500">
                    <span>Rule Support: {rule.support_pct.toFixed(3)}%</span>
                    <span>Leverage: {rule.leverage.toFixed(5)}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-skyaccent-500"
                      style={{
                        width: `${Math.min(100, (rule.lift / 2.5) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : directRules.length > 0 ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              No positive-lift (&ge; 1.0) rules exist for{" "}
              <b>{selectedProduct}</b>, but here are the highest-confidence
              mined rules involving this product:
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {directRules.slice(0, 4).map((rule) => (
                <div
                  key={rule.rule_str}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                >
                  <p className="font-bold text-navy-900">{rule.rule_str}</p>
                  <p className="mt-1 text-slate-600">
                    Confidence: <b>{rule.confidence_pct}%</b> | Support:{" "}
                    <b>{rule.support_pct}%</b> | Lift:{" "}
                    <b>{rule.lift.toFixed(2)}</b>
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : pairFallbacks.length > 0 ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-600">
              No Apriori rules met the 10% confidence threshold for{" "}
              <b>{selectedProduct}</b>, but it co-occurs frequently in these
              top pairs:
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pairFallbacks.map((p) => {
                const partner =
                  p.Product_A === selectedProduct ? p.Product_B : p.Product_A;
                return (
                  <div
                    key={p.Pair_Label}
                    className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                  >
                    <p className="font-bold capitalize text-navy-900">
                      Pair with: {partner}
                    </p>
                    <p className="mt-1 text-slate-600">
                      Co-occurred in <b>{p.Co_Occurrence_Count}</b> baskets (
                      {p.Support_Pct}% support)
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
            No association rules or top-30 pairs were mined for{" "}
            <b>{selectedProduct}</b> at the current thresholds. Select a product
            from the &ldquo;Products with Positive-Lift Rules&rdquo; group above
            to explore recommendations.
          </div>
        )}
      </div>
    </div>
  );
}
