export const MONTRA_API_PATHS = {
  health: "/health",
  stats: "/api/stats",
  dailyStats: "/api/stats/daily",
  tokens: "/api/tokens",
  tokenTrades: (address: string) => `/api/tokens/${address}/trades`,
  tokenCandles: (address: string, interval: string = "5m") => `/api/tokens/${address}/candles?interval=${interval}`,
  stream: "/api/stream",
} as const;
