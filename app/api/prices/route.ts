import { NextResponse } from "next/server";
import { COINS } from "@/lib/coins";
import type { CoinRow, PricesResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

interface UpbitTicker {
  market: string;
  trade_price: number;
  acc_trade_price_24h: number;
}

interface BinanceTicker {
  symbol: string;
  lastPrice: string;
  quoteVolume: string;
}

async function fetchUpbitValidMarkets(wanted: string[]): Promise<string[]> {
  const res = await fetch("https://api.upbit.com/v1/market/all", { cache: "no-store" });
  if (!res.ok) throw new Error(`upbit market/all ${res.status}`);
  const all = (await res.json()) as { market: string }[];
  const set = new Set(all.map((m) => m.market));
  return wanted.filter((m) => set.has(m));
}

async function fetchUpbit(markets: string[]): Promise<Map<string, UpbitTicker>> {
  const valid = await fetchUpbitValidMarkets(markets);
  if (valid.length === 0) return new Map();
  const url = `https://api.upbit.com/v1/ticker?markets=${valid.join(",")}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`upbit ticker ${res.status}`);
  const data = (await res.json()) as UpbitTicker[];
  return new Map(data.map((t) => [t.market, t]));
}

async function fetchBinance(symbols: string[]): Promise<Map<string, BinanceTicker>> {
  const param = encodeURIComponent(JSON.stringify(symbols));
  const url = `https://api.binance.com/api/v3/ticker/24hr?symbols=${param}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`binance ${res.status}`);
  const data = (await res.json()) as BinanceTicker[];
  return new Map(data.map((t) => [t.symbol, t]));
}

export async function GET() {
  const errors: string[] = [];

  const upbitMarkets = ["KRW-USDT", ...COINS.map((c) => c.upbitMarket)];
  const binanceSymbols = COINS.map((c) => c.binanceSymbol);

  const [upbitRes, binanceRes] = await Promise.allSettled([
    fetchUpbit(upbitMarkets),
    fetchBinance(binanceSymbols),
  ]);

  const upbit = upbitRes.status === "fulfilled" ? upbitRes.value : new Map<string, UpbitTicker>();
  const binance =
    binanceRes.status === "fulfilled" ? binanceRes.value : new Map<string, BinanceTicker>();

  if (upbitRes.status === "rejected") errors.push(`upbit: ${String(upbitRes.reason)}`);
  if (binanceRes.status === "rejected") errors.push(`binance: ${String(binanceRes.reason)}`);

  const usdtKrw = upbit.get("KRW-USDT")?.trade_price ?? 0;

  const rows: CoinRow[] = [];
  for (const c of COINS) {
    const u = upbit.get(c.upbitMarket);
    const b = binance.get(c.binanceSymbol);
    if (!u || !b || usdtKrw <= 0) continue;

    const upbitKrw = u.trade_price;
    const binanceUsdt = parseFloat(b.lastPrice);
    const impliedKrw = binanceUsdt * usdtKrw;
    const premiumPct = impliedKrw > 0 ? ((upbitKrw - impliedKrw) / impliedKrw) * 100 : 0;

    rows.push({
      symbol: c.symbol,
      name: c.name,
      upbitKrw,
      binanceUsdt,
      impliedKrw,
      premiumPct,
      upbitVol24hKrw: u.acc_trade_price_24h,
      binanceVol24hUsdt: parseFloat(b.quoteVolume),
    });
  }

  rows.sort((a, b) => b.premiumPct - a.premiumPct);

  const body: PricesResponse = { usdtKrw, fetchedAt: Date.now(), rows, errors };
  return NextResponse.json(body, {
    headers: { "Cache-Control": "no-store" },
  });
}
