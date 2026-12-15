import React, { useMemo, useState } from "react";
import { Menu } from "lucide-react";
import analyticsData from "./data/analyticsData.json";
import Sidebar, { NAV_ITEMS } from "./components/Sidebar";
import HomeDashboard from "./pages/HomeDashboard";
import DatasetOverview from "./pages/DatasetOverview";
import DataAnalysis from "./pages/DataAnalysis";
import TopProducts from "./pages/TopProducts";
import FrequentItemsets from "./pages/FrequentItemsets";
import AssociationRules from "./pages/AssociationRules";
import ProductRecommender from "./pages/ProductRecommender";
import BusinessInsights from "./pages/BusinessInsights";
import Conclusion from "./pages/Conclusion";

const DEFAULT_SUPPORT = 0.001;
const DEFAULT_CONFIDENCE = 0.1;
const DEFAULT_LIFT = 1.0;

export default function App() {
  const [activePage, setActivePage] = useState("home");
  const [minSupport, setMinSupport] = useState(DEFAULT_SUPPORT);
  const [minConfidence, setMinConfidence] = useState(DEFAULT_CONFIDENCE);
  const [minLift, setMinLift] = useState(DEFAULT_LIFT);
  const [mobileOpen, setMobileOpen] = useState(false);

  const filteredItemsets = useMemo(() => {
    return analyticsData.frequent_itemsets.filter(
      (fi) => fi.support >= minSupport
    );
  }, [minSupport]);

  const filteredRules = useMemo(() => {
    return analyticsData.association_rules.filter(
      (r) =>
        r.support >= minSupport &&
        r.confidence >= minConfidence &&
        r.lift >= minLift
    );
  }, [minSupport, minConfidence, minLift]);

  const handleResetFilters = () => {
    setMinSupport(DEFAULT_SUPPORT);
    setMinConfidence(DEFAULT_CONFIDENCE);
    setMinLift(DEFAULT_LIFT);
  };

  const currentNav =
    NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0];

  const renderPage = () => {
    switch (activePage) {
      case "home":
        return (
          <HomeDashboard
            data={analyticsData}
            filteredRules={filteredRules}
            filteredItemsets={filteredItemsets}
            onNavigate={setActivePage}
          />
        );
      case "dataset":
        return <DatasetOverview data={analyticsData} />;
      case "analysis":
        return <DataAnalysis data={analyticsData} />;
      case "top-products":
        return <TopProducts data={analyticsData} />;
      case "itemsets":
        return (
          <FrequentItemsets
            filteredItemsets={filteredItemsets}
            minSupport={minSupport}
          />
        );
      case "rules":
        return (
          <AssociationRules
            filteredRules={filteredRules}
            minSupport={minSupport}
            setMinSupport={setMinSupport}
            minConfidence={minConfidence}
            setMinConfidence={setMinConfidence}
            minLift={minLift}
            setMinLift={setMinLift}
          />
        );
      case "recommender":
        return <ProductRecommender data={analyticsData} />;
      case "insights":
        return (
          <BusinessInsights
            data={analyticsData}
            filteredRules={filteredRules}
          />
        );
      case "conclusion":
        return <Conclusion data={analyticsData} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        minSupport={minSupport}
        setMinSupport={setMinSupport}
        minConfidence={minConfidence}
        setMinConfidence={setMinConfidence}
        minLift={minLift}
        setMinLift={setMinLift}
        onResetFilters={handleResetFilters}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Academic Header Banner */}
        <header className="border-b border-slate-200 bg-white px-4 py-4 shadow-sm sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-navy-800 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold text-navy-900 sm:text-xl">
                  Market Basket Analytics Using Apriori Algorithm
                </h1>
                <p className="text-xs text-slate-500">
                  Section:{" "}
                  <span className="font-semibold text-skyaccent-600">
                    {currentNav.label}
                  </span>{" "}
                  · Groceries Dataset (14,963 baskets · 167 products)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-navy-50 px-3 py-1 font-mono font-semibold text-navy-800">
                Support ≥ {minSupport.toFixed(4)}
              </span>
              <span className="rounded-full bg-navy-50 px-3 py-1 font-mono font-semibold text-navy-800">
                Conf ≥ {(minConfidence * 100).toFixed(0)}%
              </span>
              <span className="rounded-full bg-sky-100 px-3 py-1 font-mono font-semibold text-navy-900">
                Lift ≥ {minLift.toFixed(2)}
              </span>
            </div>
          </div>
        </header>

        {/* Main View Area */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {renderPage()}
        </main>

        <footer className="border-t border-slate-200 bg-white px-6 py-3 text-center text-xs text-slate-500">
          Market Basket Analytics Using Apriori Algorithm · Academic Data
          Analytics Project · Built with React, Vite, Tailwind CSS &amp; Recharts
        </footer>
      </div>
    </div>
  );
}
