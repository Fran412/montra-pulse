export interface MontraStats {
  tokensLaunched: number;
  launched24h: number;
  holders: number;
  volumeUsd: number;
  volume24hUsd: number;
  feesUsd: number;
  fees24hUsd: number;
  swaps: number;
  swaps24h: number;
}
export interface MontraQuote {
  address: string; symbol: string; decimals: number; native: boolean; usd: number;
  usdSource?: string; usdAt?: number;
}
export interface MontraToken {
  address: string; name: string; symbol: string; imageUrl?: string | null;
  priceUsd: number | null; marketCapUsd: number | null; volume24hUsd: number | null;
  change24hPct: number | null; holders: number | null; swaps: number | null;
  launchedAt: number; lastTradeAt: number | null; trend?: number | null;
  quote?: MontraQuote;
  graduation?: { stage?: string; progressBps?: number; graduatedAt?: number | null };
}
export interface MontraTokensResponse {
  tokens: MontraToken[]; total: number; page: number; pages: number;
}
export interface MontraTrade {
  id: number;
  block: number;
  logIndex: number;
  txHash: string;
  t: number;
  sender: string;
  isBuy: boolean;
  quoteAmount: string;
  tokenAmount: string;
  hookFee: string;
  price: string;
}
export interface MontraTradesResponse {
  trades: MontraTrade[];
}
