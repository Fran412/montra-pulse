export const MONTRA_API_PATHS = {
  health: "/health",
  stats: "/api/stats",
  dailyStats: "/api/stats/daily",
  tokens: "/api/tokens",
  tokenTrades: (address: string) => `/api/tokens/${address}/trades`,
  tokenCandles: (address: string) => `/api/tokens/${address}/candles`,
  stream: "/api/stream",
} as const;
