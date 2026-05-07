"use client";

import { useEffect, useRef } from "react";
import type { CoinRow } from "@/lib/types";

const krw0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const krw2 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function fmtKrw(n: number) {
  if (n >= 1000) return krw0.format(Math.round(n));
  if (n >= 1) return krw2.format(n);
  return n.toFixed(4);
}
function fmtUsdt(n: number) {
  if (n >= 100) return n.toFixed(2);
  if (n >= 1) return n.toFixed(4);
  return n.toFixed(6);
}
function fmtVol(n: number) {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + "T";
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toFixed(0);
}

export default function PremiumTable({ rows }: { rows: CoinRow[] }) {
  return (
    <div className="panel overflow-hidden">
      <div className="px-4 py-2 border-b divider flex items-center justify-between">
        <span className="text-[11px] tracking-[0.18em] text-dim">김프 순위 · 높은 순</span>
        <span className="text-[11px] text-faint">{rows.length}개 종목</span>
      </div>
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-[10px] uppercase tracking-[0.15em] text-faint border-b divider">
              <th className="text-left font-normal px-4 py-2 w-10">#</th>
              <th className="text-left font-normal px-2 py-2">symbol</th>
              <th className="text-right font-normal px-2 py-2">upbit · krw</th>
              <th className="text-right font-normal px-2 py-2">binance · usdt</th>
              <th className="text-right font-normal px-2 py-2">implied · krw</th>
              <th className="text-right font-normal px-2 py-2">spread · krw</th>
              <th className="text-right font-normal px-2 py-2">vol24h · upbit</th>
              <th className="text-right font-normal px-4 py-2 w-28">premium %</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0
              ? Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b divider">
                    <td colSpan={8} className="px-4 py-3 text-faint text-xs">
                      <span className="inline-block w-3 h-3 mr-2 align-middle border border-faint animate-pulse" />
                      loading...
                    </td>
                  </tr>
                ))
              : rows.map((r, i) => <Row key={r.symbol} r={r} idx={i} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Row({ r, idx }: { r: CoinRow; idx: number }) {
  const prev = useRef<number | null>(null);
  const cellRef = useRef<HTMLTableRowElement | null>(null);

  useEffect(() => {
    const cur = r.upbitKrw;
    if (prev.current != null && cellRef.current && cur !== prev.current) {
      const cls = cur > prev.current ? "flash-green" : "flash-red";
      cellRef.current.classList.add(cls);
      const t = setTimeout(() => cellRef.current?.classList.remove(cls), 800);
      return () => clearTimeout(t);
    }
    prev.current = cur;
  }, [r.upbitKrw]);

  const spread = r.upbitKrw - r.impliedKrw;
  const cls =
    r.premiumPct >= 3
      ? "text-red"
      : r.premiumPct >= 1
      ? "text-amber"
      : r.premiumPct <= -1
      ? "text-cyan"
      : "text-dim";
  const sign = r.premiumPct >= 0 ? "+" : "";
  const spreadCls = spread >= 0 ? "text-green" : "text-red";

  return (
    <tr
      ref={cellRef}
      className="border-b divider hover:bg-[#0f0f0f] transition-colors"
    >
      <td className="px-4 py-2.5 text-faint text-[11px] text-center">{String(idx + 1).padStart(2, "0")}</td>
      <td className="px-2 py-2.5">
        <span className="font-semibold tracking-wider">{r.symbol}</span>
        <span className="text-faint text-[10px] ml-2">{r.name}</span>
      </td>
      <td className="px-2 py-2.5 text-right">₩{fmtKrw(r.upbitKrw)}</td>
      <td className="px-2 py-2.5 text-right text-dim">${fmtUsdt(r.binanceUsdt)}</td>
      <td className="px-2 py-2.5 text-right text-faint">₩{fmtKrw(r.impliedKrw)}</td>
      <td className={`px-2 py-2.5 text-right ${spreadCls}`}>
        {spread >= 0 ? "+" : ""}
        ₩{fmtKrw(Math.abs(spread))}
      </td>
      <td className="px-2 py-2.5 text-right text-faint">₩{fmtVol(r.upbitVol24hKrw)}</td>
      <td className={`px-4 py-2.5 text-right font-semibold ${cls}`}>
        <span className="inline-block min-w-[80px]">
          {sign}
          {r.premiumPct.toFixed(2)}%
        </span>
      </td>
    </tr>
  );
}
