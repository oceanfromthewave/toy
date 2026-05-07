"use client";

import { useEffect, useRef, useState } from "react";
import PremiumTable from "@/components/PremiumTable";
import StatBar from "@/components/StatBar";
import type { PricesResponse } from "@/lib/types";

const POLL_MS = 5000;

export default function Home() {
  const [data, setData] = useState<PricesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now());
  const inFlight = useRef(false);

  const fetchPrices = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    try {
      const res = await fetch("/api/prices", { cache: "no-store" });
      const json = (await res.json()) as PricesResponse;
      if (!res.ok) throw new Error("fetch failed");
      setData(json);
      setError(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      inFlight.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
    const id = setInterval(fetchPrices, POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      clearInterval(id);
      clearInterval(tick);
    };
  }, []);

  const ageMs = data ? now - data.fetchedAt : 0;
  const stale = ageMs > 12000;
  const alerts = data?.rows.filter((r) => r.premiumPct >= 3 || r.premiumPct <= -1) ?? [];

  const ts = new Date(now);
  const hh = String(ts.getHours()).padStart(2, "0");
  const mm = String(ts.getMinutes()).padStart(2, "0");
  const ss = String(ts.getSeconds()).padStart(2, "0");

  return (
    <main className="min-h-screen">
      <div className="border-b divider px-4 py-2 flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className={loading ? "dot-stale" : stale ? "dot-stale" : "dot-live"} />
            <span className="text-dim tracking-wider">
              {loading ? "갱신중" : stale ? "지연" : "실시간"}
            </span>
          </div>
          <span className="text-faint">|</span>
          <span className="text-dim tracking-[0.2em]">김치 헌터</span>
          <span className="text-faint text-[10px]">v1.0</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-faint">업비트</span>
          <span className="text-dim">×</span>
          <span className="text-faint">바이낸스</span>
          <span className="text-faint">|</span>
          <span className="text-dim tabular-nums">{`${hh}:${mm}:${ss}`}</span>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="alert-bar border-b divider px-4 py-1.5 text-[11px] flex items-center gap-3 overflow-x-auto scrollbar-thin whitespace-nowrap">
          <span className="text-red font-semibold tracking-[0.2em]">▶ 신호</span>
          {alerts.slice(0, 8).map((a) => (
            <span key={a.symbol} className="text-dim">
              <span className="text-text">{a.symbol}</span>{" "}
              <span className={a.premiumPct >= 3 ? "text-red" : "text-cyan"}>
                {a.premiumPct >= 0 ? "+" : ""}
                {a.premiumPct.toFixed(2)}%
              </span>
            </span>
          ))}
        </div>
      )}

      <div className="px-4 md:px-6 py-6 max-w-[1400px] mx-auto">
        <header className="mb-5 flex items-end justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-[0.05em]">
              <span className="text-amber">▎</span> 차익거래 터미널
            </h1>
            <p className="text-faint text-xs mt-1 tracking-wider">
              업비트(원) × 바이낸스(테더) → 김치 프리미엄 · 5초마다 갱신 · 운영비 0원
            </p>
          </div>
          <button
            onClick={fetchPrices}
            disabled={loading}
            className="text-[11px] tracking-[0.15em] border px-3 py-1.5 hover:bg-[#0f0f0f] disabled:opacity-50 transition"
            style={{ borderColor: "var(--border-strong)" }}
          >
            {loading ? "..." : "새로고침"}
          </button>
        </header>

        <div className="mb-5">
          <StatBar data={data} ageMs={ageMs} />
        </div>

        {error && (
          <div className="panel mb-5 px-4 py-3 text-red text-xs" style={{ borderColor: "rgba(255,58,94,0.4)" }}>
            <span className="text-faint mr-2">오류 //</span>
            {error}
          </div>
        )}

        <PremiumTable rows={data?.rows ?? []} />

        <div className="mt-6 panel-2 px-4 py-3 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-[11px] text-dim">
          <div>
            <span className="text-faint tracking-[0.18em] block mb-1">색상 표시</span>
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <span><span className="text-red">■</span> +3% 이상  차익 신호</span>
              <span><span className="text-amber">■</span> +1% 이상  관망</span>
              <span><span className="text-dim">■</span> 보통</span>
              <span><span className="text-cyan">■</span> −1% 이하  역프</span>
            </div>
          </div>
          <div>
            <span className="text-faint tracking-[0.18em] block mb-1">계산식</span>
            <span className="text-dim">김프 = (업비트 원화 − 바이낸스 테더가 × 테더 원화) ÷ 환산 원화 × 100</span>
          </div>
        </div>

        <div className="mt-3 text-[10px] text-faint leading-relaxed">
          투자 권유 아님 · 출금 수수료 / 송금 시간 / 슬리피지 / 세금 미반영 · 신호일 뿐 실행은 본인 책임
        </div>
      </div>
    </main>
  );
}
