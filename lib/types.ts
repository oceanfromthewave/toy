export interface CoinRow {
  symbol: string;
  name: string;
  upbitKrw: number;
  binanceUsdt: number;
  impliedKrw: number;
  premiumPct: number;
  upbitVol24hKrw: number;
  binanceVol24hUsdt: number;
}

export interface PricesResponse {
  usdtKrw: number;
  fetchedAt: number;
  rows: CoinRow[];
  errors: string[];
}
