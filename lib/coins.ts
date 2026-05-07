export interface CoinSpec {
  symbol: string;
  name: string;
  upbitMarket: string;
  binanceSymbol: string;
}

export const COINS: CoinSpec[] = [
  { symbol: "BTC", name: "Bitcoin", upbitMarket: "KRW-BTC", binanceSymbol: "BTCUSDT" },
  { symbol: "ETH", name: "Ethereum", upbitMarket: "KRW-ETH", binanceSymbol: "ETHUSDT" },
  { symbol: "XRP", name: "XRP", upbitMarket: "KRW-XRP", binanceSymbol: "XRPUSDT" },
  { symbol: "SOL", name: "Solana", upbitMarket: "KRW-SOL", binanceSymbol: "SOLUSDT" },
  { symbol: "ADA", name: "Cardano", upbitMarket: "KRW-ADA", binanceSymbol: "ADAUSDT" },
  { symbol: "DOGE", name: "Dogecoin", upbitMarket: "KRW-DOGE", binanceSymbol: "DOGEUSDT" },
  { symbol: "AVAX", name: "Avalanche", upbitMarket: "KRW-AVAX", binanceSymbol: "AVAXUSDT" },
  { symbol: "DOT", name: "Polkadot", upbitMarket: "KRW-DOT", binanceSymbol: "DOTUSDT" },
  { symbol: "LINK", name: "Chainlink", upbitMarket: "KRW-LINK", binanceSymbol: "LINKUSDT" },
  { symbol: "POL", name: "Polygon", upbitMarket: "KRW-POL", binanceSymbol: "POLUSDT" },
  { symbol: "TRX", name: "TRON", upbitMarket: "KRW-TRX", binanceSymbol: "TRXUSDT" },
  { symbol: "ATOM", name: "Cosmos", upbitMarket: "KRW-ATOM", binanceSymbol: "ATOMUSDT" },
  { symbol: "NEAR", name: "NEAR", upbitMarket: "KRW-NEAR", binanceSymbol: "NEARUSDT" },
  { symbol: "ARB", name: "Arbitrum", upbitMarket: "KRW-ARB", binanceSymbol: "ARBUSDT" },
  { symbol: "APT", name: "Aptos", upbitMarket: "KRW-APT", binanceSymbol: "APTUSDT" },
  { symbol: "SUI", name: "Sui", upbitMarket: "KRW-SUI", binanceSymbol: "SUIUSDT" },
  { symbol: "SEI", name: "Sei", upbitMarket: "KRW-SEI", binanceSymbol: "SEIUSDT" },
  { symbol: "INJ", name: "Injective", upbitMarket: "KRW-INJ", binanceSymbol: "INJUSDT" },
];
