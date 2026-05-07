"use client";

import type { PricesResponse } from "@/lib/types";

const krw0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export default function StatBar({ data, ageMs }: { data: PricesResponse | null; ageMs: number }) {
  const avg =
    data && data.rows.length > 0
      ? data.rows.reduce((s, r) => s + r.premiumPct, 0) / data.rows.length
      : 0;
  const max = data?.rows[0];
  const min = data && data.rows.length > 0 ? data.rows[data.rows.length - 1] : null;
  const ageSec = Math.floor(ageMs / 1000);
  const stale = ageSec > 12;

  const cells = [
    { k: "USDT/KRW", v: data ? `₩${krw0.format(Math.round(data.usdtKrw))}` : "—", c: "" },
    {
      k: "AVG PREMIUM",
      v: data ? `${avg >= 0 ? "+" : ""}${avg.toFixed(3)}%` : "—",
      c: avg >= 1 ? "text-amber" : avg <= -1 ? "text-cyan" : "",
    },
    {
      k: "MAX",
      v: max ? `${max.symbol} ${max.premiumPct >= 0 ? "+" : ""}${max.premiumPct.toFixed(2)}%` : "—",
      c: max && max.premiumPct >= 3 ? "text-red" : max && max.premiumPct >= 1 ? "text-amber" : "",
    },
    {
      k: "MIN",
      v: min ? `${min.symbol} ${min.premiumPct >= 0 ? "+" : ""}${min.premiumPct.toFixed(2)}%` : "—",
      c: min && min.premiumPct <= -1 ? "text-cyan" : "",
    },
    {
      k: "AGE",
      v: data ? `${ageSec}s` : "—",
      c: stale ? "text-amber" : "text-green",
    },
    {
      k: "SYMBOLS",
      v: data ? `${data.rows.length}` : "—",
      c: "",
    },
  ];

  return (
    <div className="panel grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-x divide-y md:divide-y-0 divider">
      {cells.map((c) => (
        <div key={c.k} className="px-4 py-3">
          <div className="text-[10px] tracking-[0.18em] text-faint uppercase mb-1">{c.k}</div>
          <div className={`text-[15px] font-semibold ${c.c}`}>{c.v}</div>
        </div>
      ))}
    </div>
  );
}
