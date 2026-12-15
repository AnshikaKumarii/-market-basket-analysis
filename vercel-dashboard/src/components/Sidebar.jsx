import React from "react";
import {
  Award,
  BarChart3,
  CheckCircle2,
  Database,
  GitBranch,
  Home,
  Layers,
  Lightbulb,
  RotateCcw,
  ShoppingBasket,
  Sparkles,
  X,
} from "lucide-react";

export const NAV_ITEMS = [
  { id: "home", label: "Home Dashboard", icon: Home },
  { id: "dataset", label: "Dataset Overview", icon: Database },
  { id: "analysis", label: "Data Analysis", icon: BarChart3 },
  { id: "top-products", label: "Top 10 Products", icon: Award },
  { id: "itemsets", label: "Frequent Itemsets", icon: Layers },
  { id: "rules", label: "Association Rules", icon: GitBranch },
  { id: "recommender", label: "Product Recommender", icon: Sparkles },
  { id: "insights", label: "Business Insights", icon: Lightbulb },
  { id: "conclusion", label: "Conclusion", icon: CheckCircle2 },
];

export default function Sidebar({
  activePage,
  onSelectPage,
  minSupport,
  setMinSupport,
  minConfidence,
  setMinConfidence,
  minLift,
  setMinLift,
  onResetFilters,
  mobileOpen,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy-800 text-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-navy-700 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-skyaccent-500 text-white shadow">
              <ShoppingBasket className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold leading-tight text-white">
                Market Basket AI
              </h2>
              <p className="text-[11px] text-sky-200">Apriori Analytics</p>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="rounded-md p-1 text-slate-300 hover:bg-navy-700 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sky-300/80">
            Dashboard Sections
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectPage(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                  active
                    ? "bg-skyaccent-500 text-white shadow-sm"
                    : "text-slate-200 hover:bg-navy-700/80 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Global Apriori Controls */}
        <div className="border-t border-navy-700 bg-navy-900/60 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              Apriori Thresholds
            </span>
            <button
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-sky-200 hover:bg-navy-700 hover:text-white"
              title="Reset to default thresholds"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="mb-1 flex justify-between text-slate-200">
                <span>Min Support</span>
                <span className="font-mono font-semibold text-sky-300">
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
                className="w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-slate-200">
                <span>Min Confidence</span>
                <span className="font-mono font-semibold text-sky-300">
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
                className="w-full accent-sky-400"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-slate-200">
                <span>Min Lift</span>
                <span className="font-mono font-semibold text-sky-300">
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
                className="w-full accent-sky-400"
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
