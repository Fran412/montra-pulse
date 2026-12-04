# Montra API reconnaissance

Last checked: 4 December 2026

## Source of truth

The current Montra API documentation identifies the public read API base as `https://api.montraxyz.com`, with no authentication required for documented read endpoints and browser CORS enabled. It documents indexed token, price, chart, trade, holder and platform-stat data, plus a server-sent events stream for live trades.

Official documentation: https://montra.exchange/docs/api/

## Endpoints to validate against live responses

| Endpoint | Intended use | Status in this project |
| --- | --- | --- |
| `/health` | Indexer/API health | Routed through local `/api/health`; live schema still needs runtime verification |
| `/api/stats` | Platform totals | Used by local overview proxy; response mapping pending |
| `/api/stats/daily` | Historical daily totals | Documented candidate; not yet integrated |
| `/api/tokens` | Token discovery | Used by local overview proxy; pagination and response mapping pending |
| `/api/tokens/{address}` | Token detail | Candidate for detail page |
| `/api/tokens/{address}/trades` | Token trade history | Candidate for activity view |
| `/api/tokens/{address}/candles` | OHLCV chart history | Candidate for charts |
| `/api/tokens/{address}/holders` | Holder information | Candidate for token details |
| `/api/stream` | Live trade updates (SSE) | Not connected yet; reconnect and backoff behaviour still to test |

## Important domain discrepancy

Older integration notes referenced `https://api.montramarkets.xyz`. The current official API documentation names `https://api.montraxyz.com`. This project defaults to the current documented host, but keeps it configurable through `MONTRA_API_BASE_URL`. Do not silently switch hosts without checking both health and payloads.

## Data integrity rules

- Treat API responses as untrusted input and validate before rendering.
- Confirm pagination, numeric units, timestamp format and nullable fields before building the token table.
- Do not equate total token count from the token list with platform stats until their definitions and pagination are understood.
- Never substitute fabricated metrics when an endpoint fails.
- Show the fetch time and make stale or partial data visible.
- Respect HTTP 429 with reduced polling and backoff; do not create one stream per component.

## Next reconnaissance tasks

1. Check `/health`, `/api/stats` and `/api/tokens` from a local runtime.
2. Save representative redacted JSON fixtures and define runtime schemas.
3. Determine token-list pagination and stable sort fields.
4. Verify candle intervals, price units, and trade-side semantics.
5. Test a single SSE connection, heartbeat, disconnect and reconnect behaviour.
