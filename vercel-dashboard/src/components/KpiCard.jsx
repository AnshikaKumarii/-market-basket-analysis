import React from "react";

export default function KpiCard({ title, value, subtitle, icon: Icon, accent = "navy" }) {
  const accentStyles = {
    navy: "border-l-navy-600 bg-white",
    sky: "border-l-skyaccent-500 bg-white",
    indigo: "border-l-blue-600 bg-white",
  };
  const iconBg = {
    navy: "bg-navy-50 text-navy-600",
    sky: "bg-sky-50 text-skyaccent-600",
    indigo: "bg-blue-50 text-blue-700",
  };

  return (
    <div
      className={`rounded-xl border border-slate-200 border-l-4 ${
        accentStyles[accent] || accentStyles.navy
      } p-4 shadow-sm transition hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 truncate">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
              iconBg[accent] || iconBg.navy
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
