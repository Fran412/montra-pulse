# Montra API reconnaissance

Last checked: 4 December 2026

## Confirmed host and routes

The user tested the live API at `https://api.montramarkets.xyz`. It returned valid JSON for `/health`, `/api/stats` and `/api/tokens`. The public documentation currently names `https://api.montraxyz.com`, so keep the responding host configurable through `MONTRA_API_BASE_URL` and do not silently switch it.

## Confirmed response shapes

### `GET /api/stats`

Fields observed: `tokensLaunched`, `launched24h`, `holders`, `volumeUsd`, `volume24hUsd`, `feesUsd`, `fees24hUsd`, `swaps`, `swaps24h`, plus quote-asset breakdowns.

### `GET /api/tokens`

Response wrapper: `{ tokens, total, page, pages }`.

Each token includes address, name, symbol, imageUrl, creator, poolId, quote metadata, supply and burned values, price and USD price, market cap and USD market cap, 24h and 1h volume, nullable 24h percentage change, holders, swaps, launch/last-trade timestamps, fee configuration, recipient information, trend, graduation progress and LP-line progress.

Observed nullable fields include `change24hPct`, `lastTradeAt`, `graduation.graduatedAt` and `lpLine.activeAt`. Numeric values can be very small or very large; preserve the source values and format only for display.

The UI currently requests `/api/tokens?page=N` for pagination. Search is explicitly limited to the currently loaded page until a server-side search parameter is verified.

## Routes still to verify

| Endpoint | Intended use | Status |
| --- | --- | --- |
| `/health` | Indexer/API health | User supplied a successful response |
| `/api/stats` | Platform totals | User supplied a successful response |
| `/api/tokens` | Token discovery | User supplied a successful response |
| `/api/tokens/{address}/trades` | Per-token trade history | Not yet tested |
| `/api/tokens/{address}/candles` | OHLCV chart history | Not yet tested |
| `/api/tokens/{address}/holders` | Holder details | Not yet tested |
| `/api/stream` | Live trade updates (SSE) | Documented, not yet tested |

## Data integrity rules

- Treat API responses as untrusted input and validate before rendering.
- Never substitute fabricated metrics or chart points when an endpoint fails.
- Show fetch time and make stale or partial data visible.
- Respect HTTP 429 with reduced polling and backoff.
- Do not equate total token count from the token list with platform stats until definitions and pagination are understood.
- Names, symbols and images are creator-provided metadata, not identity proofs.

## Next reconnaissance tasks

1. Confirm that `?page=2` returns page 2 and valid pagination metadata.
2. Inspect a live per-token trades response and confirm trade-side, amount, USD value and timestamp fields.
3. Test the SSE stream's initial event, heartbeat and reconnect behaviour.
4. Verify candle intervals and price units before adding charts.

## Documentation

Official API documentation: https://montra.exchange/docs/api/
