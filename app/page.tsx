import { Activity, ArrowLeft, ArrowRight, BarChart3, Coins, Radio, Users, Waves } from "lucide-react";
import { montraFetch } from "@/lib/api/client";
import { MONTRA_API_PATHS } from "@/lib/api/paths";
import type { MontraStats, MontraTokensResponse, MontraToken, MontraTradesResponse, MontraTrade, MontraCandlesResponse } from "@/types/montra";
import PriceChart from "@/app/components/price-chart";
import CopyButton from "@/app/components/copy-button";

type SearchParams = Promise<{ page?: string; q?: string; token?: string; interval?: string }>;
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compactUsd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 8 });
const significant = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 5 });
function metricValue(value: number | undefined, format: (value: number) => string) {
  return typeof value === "number" && Number.isFinite(value) ? format(value) : "—";
}
function shortAddress(address: string) { return `${address.slice(0, 6)}…${address.slice(-4)}`; }
function tradeTime(timestamp: number) {
  if (!Number.isFinite(timestamp)) return "—";
  return `${new Date(timestamp).toISOString().slice(0, 16).replace("T", " ")} UTC`;
}
function launchDate(timestamp: number | null | undefined) {
  if (typeof timestamp !== "number" || !Number.isFinite(timestamp) || timestamp <= 0) return "—";
  return new Date(timestamp).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}
function tradePrice(price: string) {
  const value = Number(price);
  return Number.isFinite(value) ? significant.format(value) : "—";
}

function TokenRow({ token, page, query }: { token: MontraToken; page: number; query: string }) {
  const change = token.change24hPct;
  const tradeHref = `/?page=${page}${query ? `&q=${encodeURIComponent(query)}` : ""}&token=${token.address}#activity`;
  return <tr>
    <td><div className="asset-cell">
      {token.imageUrl ? <img className="token-image" src={token.imageUrl} alt="" loading="lazy" /> : <span className="token-placeholder">{token.symbol.slice(0, 1)}</span>}
      <div><strong>{token.name || token.symbol}</strong><span className="symbol">{token.symbol} · {shortAddress(token.address)}</span></div>
    </div></td>
    <td>{token.priceUsd === null ? "—" : usd.format(token.priceUsd)}</td>
    <td>{token.marketCapUsd === null ? "—" : compactUsd.format(token.marketCapUsd)}</td>
    <td>{token.volume24hUsd === null ? "—" : compactUsd.format(token.volume24hUsd)}</td>
    <td className={change === null ? "muted" : change >= 0 ? "positive" : "negative"}>{change === null ? "—" : `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`}</td>
    <td>{token.holders === null ? "—" : number.format(token.holders)}</td>
    <td><span className={`stage stage-${token.graduation?.stage || "unknown"}`}>{token.graduation?.stage || "—"}</span></td>
    <td><a className="trade-select" href={tradeHref}>Trades <ArrowRight size={12}/></a></td>
  </tr>;
}

function TradeRow({ trade, quoteSymbol }: { trade: MontraTrade; quoteSymbol: string }) {
  return <div className="trade-row">
    <span className={`trade-side ${trade.isBuy ? "positive" : "negative"}`}>{trade.isBuy ? "BUY" : "SELL"}</span>
    <div className="trade-wallet"><strong>{shortAddress(trade.sender)}</strong><span>Tx {shortAddress(trade.txHash)}</span></div>
    <div className="trade-price"><strong>{tradePrice(trade.price)} {quoteSymbol}</strong><span>Execution price</span></div>
    <time>{tradeTime(trade.t)}</time>
  </div>;
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedPage = Number.parseInt(params.page || "1", 10);
  const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1;
  const query = (params.q || "").trim().slice(0, 80);
  const supportedIntervals = ["1m", "5m", "15m", "1h", "4h", "1d"] as const;
  const interval = supportedIntervals.includes(params.interval as typeof supportedIntervals[number]) ? params.interval! : "5m";
  const requestedToken = typeof params.token === "string" && /^0x[a-fA-F0-9]{40}$/.test(params.token) ? params.token : null;
  const [statsResult, tokensResult] = await Promise.allSettled([
    montraFetch<MontraStats>(MONTRA_API_PATHS.stats),
    montraFetch<MontraTokensResponse>(`${MONTRA_API_PATHS.tokens}?page=${page}`),
  ]);
  const stats = statsResult.status === "fulfilled" ? statsResult.value : null;
  const tokenPayload = tokensResult.status === "fulfilled" ? tokensResult.value : null;
  const tokens = tokenPayload?.tokens ?? [];
  const filteredTokens = query ? tokens.filter(token =>
    [token.name, token.symbol, token.address].some(value => value.toLowerCase().includes(query.toLowerCase()))
  ) : tokens;
  const selectedToken = tokens.find(token => token.address.toLowerCase() === requestedToken?.toLowerCase()) ?? (requestedToken ? null : tokens[0] ?? null);
  const [tradesResult, candlesResult] = selectedToken
    ? await Promise.all([
        Promise.allSettled([montraFetch<MontraTradesResponse>(MONTRA_API_PATHS.tokenTrades(selectedToken.address))]),
        Promise.allSettled([montraFetch<MontraCandlesResponse>(MONTRA_API_PATHS.tokenCandles(selectedToken.address, interval))]),
      ])
    : [null, null];
  const tradePayload = tradesResult?.[0].status === "fulfilled" ? tradesResult[0].value : null;
  const candlePayload = candlesResult?.[0].status === "fulfilled" ? candlesResult[0].value : null;
  const live = Boolean(stats && tokenPayload);
  const lastPage = tokenPayload?.pages ?? 1;
  const previousHref = `/?page=${Math.max(1, page - 1)}${query ? `&q=${encodeURIComponent(query)}` : ""}#markets`;
  const nextHref = `/?page=${Math.min(lastPage, page + 1)}${query ? `&q=${encodeURIComponent(query)}` : ""}#markets`;

  const metrics = [
    { label: "24H VOLUME", value: metricValue(stats?.volume24hUsd, compactUsd.format), note: "Trading volume in the last 24 hours", icon: BarChart3 },
    { label: "TOKENS LAUNCHED", value: metricValue(stats?.tokensLaunched, number.format), note: stats ? `${number.format(stats.launched24h)} launched in 24h` : "Live platform statistic", icon: Coins },
    { label: "TOTAL SWAPS", value: metricValue(stats?.swaps, number.format), note: stats ? `${number.format(stats.swaps24h)} swaps in 24h` : "Completed trades indexed", icon: Activity },
    { label: "NETWORK FEES", value: metricValue(stats?.feesUsd, compactUsd.format), note: stats ? `${compactUsd.format(stats.fees24hUsd)} in 24h fees` : "Cumulative reported fees", icon: Waves },
    { label: "HOLDERS", value: metricValue(stats?.holders, number.format), note: "Total holders reported by Montra", icon: Users },
  ];

  return <main className="shell">
    <header className="topbar">
      <div><div className="brand">MONTRA<span> PULSE</span></div><div className="eyebrow" style={{ marginTop: 5 }}>MARKET INTELLIGENCE</div></div>
      <div className="status"><i className={`dot ${live ? "live-dot" : ""}`} />{live ? "Live API data · refreshes every 30s" : "API data partially unavailable"}</div>
    </header>
    <section className="hero"><div className="eyebrow">ELYSIUM ECOSYSTEM / OVERVIEW</div><h1>See what’s moving on Montra.</h1><p>A clearer view of token markets, trading activity and ecosystem momentum.</p></section>
    <section className="grid">{metrics.map(({ label, value, note, icon: Icon }) => <article className="panel" key={label}>
      <div className="metric-top"><span className="metric-label">{label}</span><Icon size={17} color="#ff8a3d" /></div>
      <div className="metric-value">{value}</div><div className="metric-note">{note}</div>
    </article>)}</section>
    <div className="section-head" id="markets"><div><h2>Token markets</h2><span className="muted section-meta">{tokenPayload ? `${number.format(tokenPayload.total)} markets indexed` : "Market explorer"}</span></div>
      <form action="/" method="get" className="search-form"><input type="hidden" name="page" value={String(page)} /><input aria-label="Search current token page" name="q" defaultValue={query} placeholder="Search name, ticker or address…" /><button type="submit">Search</button></form>
    </div>
    <section className="panel table-wrap"><table className="market-table">
      <thead><tr><th>ASSET</th><th>PRICE</th><th>MARKET CAP</th><th>24H VOLUME</th><th>24H CHANGE</th><th>HOLDERS</th><th>STAGE</th><th></th></tr></thead>
      <tbody>{filteredTokens.length ? filteredTokens.map(token => <TokenRow key={token.address} token={token} page={page} query={query} />) : <tr><td colSpan={8} className="empty">{tokensResult.status === "rejected" ? "Token data is temporarily unavailable. Please refresh shortly." : query ? "No matches on this page. Try another name or ticker, or clear your search." : "No token data returned by the API."}</td></tr>}</tbody>
    </table></section>
    <div className="pagination">
      <span className="muted">{query ? `${filteredTokens.length} matches on this page` : tokenPayload ? `Showing page ${tokenPayload.page} of ${tokenPayload.pages}` : "Pagination unavailable"}</span>
      <div><a className={page <= 1 ? "page-link disabled" : "page-link"} href={previousHref} aria-disabled={page <= 1}><ArrowLeft size={14}/> Previous</a><a className={page >= lastPage ? "page-link disabled" : "page-link"} href={nextHref} aria-disabled={page >= lastPage}>Next <ArrowRight size={14}/></a></div>
    </div>
    <div className="section-head" id="token-details"><div><h2>Token overview</h2><span className="muted section-meta">{selectedToken ? `Selected market · ${selectedToken.symbol}` : "Select a token from the market table"}</span></div></div>
    <section className="panel token-detail-panel">
      {!selectedToken ? <div className="empty">Select a token to inspect its market details.</div> : <>
        <div className="token-detail-heading">
          <div className="asset-cell">
            {selectedToken.imageUrl ? <img className="token-detail-image" src={selectedToken.imageUrl} alt="" /> : <span className="token-detail-image token-placeholder">{selectedToken.symbol.slice(0, 1)}</span>}
            <div><h3>{selectedToken.name || selectedToken.symbol}</h3><span className="symbol">{selectedToken.symbol} · {selectedToken.graduation?.stage || "Stage unavailable"}</span></div>
          </div>
          <div className="token-detail-price"><strong>{selectedToken.priceUsd === null ? "—" : usd.format(selectedToken.priceUsd)}</strong><span className={selectedToken.change24hPct === null ? "muted" : selectedToken.change24hPct >= 0 ? "positive" : "negative"}>{selectedToken.change24hPct === null ? "24h change unavailable" : `${selectedToken.change24hPct >= 0 ? "+" : ""}${selectedToken.change24hPct.toFixed(2)}% (24h)`}</span></div>
        </div>
        <div className="token-detail-grid">
          <div><span>MARKET CAP</span><strong>{selectedToken.marketCapUsd === null ? "—" : compactUsd.format(selectedToken.marketCapUsd)}</strong></div>
          <div><span>24H VOLUME</span><strong>{selectedToken.volume24hUsd === null ? "—" : compactUsd.format(selectedToken.volume24hUsd)}</strong></div>
          <div><span>HOLDERS</span><strong>{selectedToken.holders === null ? "—" : number.format(selectedToken.holders)}</strong></div>
          <div><span>RECORDED SWAPS</span><strong>{selectedToken.swaps === null ? "—" : number.format(selectedToken.swaps)}</strong></div>
          <div><span>LAUNCHED</span><strong>{launchDate(selectedToken.launchedAt)}</strong></div>
          <div><span>LAST TRADE</span><strong>{launchDate(selectedToken.lastTradeAt)}</strong></div>
          <div><span>QUOTE ASSET</span><strong>{selectedToken.quote?.symbol || "—"}</strong></div>
          <div><span>GRADUATION</span><strong>{selectedToken.graduation?.stage || "—"}</strong></div>
        </div>
        <div className="token-identifiers">
          <div><span>CONTRACT ADDRESS</span><div className="identifier-value"><code>{selectedToken.address}</code><CopyButton value={selectedToken.address} label="contract address" /></div></div>
          <div><span>CREATOR</span><div className="identifier-value"><code>{selectedToken.creator || "Not provided by API"}</code>{selectedToken.creator ? <CopyButton value={selectedToken.creator} label="creator address" /> : null}</div></div>
          <div><span>POOL ID</span><div className="identifier-value"><code>{selectedToken.poolId || "Not provided by API"}</code>{selectedToken.poolId ? <CopyButton value={selectedToken.poolId} label="pool ID" /> : null}</div></div>
          <div><span>QUOTE CONTRACT</span><div className="identifier-value"><code>{selectedToken.quote?.address || "Not provided by API"}</code>{selectedToken.quote?.address ? <CopyButton value={selectedToken.quote.address} label="quote contract" /> : null}</div></div>
        </div>
      </>}
    </section>
    <div className="section-head" id="chart"><div><h2>Price history</h2><span className="muted section-meta">{selectedToken ? `${selectedToken.symbol} · ${candlePayload?.interval || "5m"} candles` : "Select a token to view price history"}</span></div></div>
    <section className="panel price-chart-panel">
      {!selectedToken ? <div className="empty">Choose a token to load its historical price chart.</div>
        : candlesResult?.[0].status === "rejected" ? <div className="empty">Historical candles are temporarily unavailable for this token.</div>
        : candlePayload?.candles?.length ? <PriceChart candles={candlePayload.candles} quoteSymbol={selectedToken.quote?.symbol || "quote units"} interval={candlePayload.interval} baseHref={`/?page=${page}${query ? `&q=${encodeURIComponent(query)}` : ""}&token=${selectedToken.address}`} />
        : <div className="empty">No historical candles were returned for this token.</div>}
    </section>
    <div className="trade-footnote">Chart uses the API’s reported OHLC close prices and quote-asset denomination. Volume fields remain raw API units and are not plotted until decimals are verified.</div>
    <div className="section-head" id="activity"><div><h2>Recent activity</h2><span className="muted section-meta"><Radio size={13}/> {selectedToken ? `Trades for ${selectedToken.name} (${selectedToken.symbol})` : "Select a token to inspect its trades"}</span></div></div>
    <section className="panel trade-feed">
      {!selectedToken ? <div className="empty">Choose Trades beside a token in the market table to load its recent activity.</div>
        : tradesResult?.[0].status === "rejected" ? <div className="empty">Trade history is temporarily unavailable for this token.</div>
        : tradePayload?.trades?.length ? tradePayload.trades.slice(0, 10).map(trade => <TradeRow key={`${trade.id}-${trade.logIndex}`} trade={trade} quoteSymbol={selectedToken.quote?.symbol || "quote units"}/>)
        : <div className="empty">No recent trades were returned for this token.</div>}
    </section>
    <div className="trade-footnote">Trade prices are shown in the token’s quote asset. Raw token amounts are not converted because token decimals have not yet been verified. Transaction links will be added after confirming the Elysium explorer URL.</div>
    <div className="notice">Data source: Montra public API. Server-side data cache refreshes every 30 seconds. Search currently filters the loaded page only. A dash means the source did not provide a usable value.</div>
    <footer className="footer"><span>MONTRA PULSE · INDEPENDENT ECOSYSTEM TOOL</span><span>READ-ONLY · LIVE MARKET DATA</span></footer>
  </main>;
}
