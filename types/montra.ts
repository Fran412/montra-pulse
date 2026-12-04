export type ApiStatus = "live" | "stale" | "unavailable";
export interface MarketStats { totalTokens?: number; totalTrades?: number; totalVolumeUsd?: number; volume24hUsd?: number; totalFeesUsd?: number; updatedAt?: string; }
export interface MontraToken { address: string; name?: string; symbol?: string; priceUsd?: number; marketCapUsd?: number; volume24hUsd?: number; priceChange24h?: number; holders?: number; }
export interface MontraTrade { id: string; tokenAddress: string; tokenSymbol?: string; side: "buy" | "sell" | "unknown"; amountUsd?: number; timestamp: string; txHash?: string; }
