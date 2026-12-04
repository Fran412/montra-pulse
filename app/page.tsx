import { Activity, ArrowLeft, ArrowRight, BarChart3, Coins, Radio, Users, Waves } from "lucide-react";
import { montraFetch } from "@/lib/api/client";
import { MONTRA_API_PATHS } from "@/lib/api/paths";
import type { MontraStats, MontraTokensResponse, MontraToken } from "@/types/montra";

type SearchParams = Promise<{ page?: string; q?: string }>;
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compactUsd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 8 });
function metricValue(value: number | undefined, format: (value: number) => string) {
  return typeof value === "number" && Number.isFinite(value) ? format(value) : "—";
}
function shortAddress(address: string) { return `${address.slice(0, 6)}…${address.slice(-4)}`; }

function TokenRow({ token }: { token: MontraToken }) {
  const change = token.change24hPct;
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
  </tr>;
}

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedPage = Number.parseInt(params.page || "1", 10);
  const page = Number.isFinite(requestedPage) ? Math.max(1, requestedPage) : 1;
  const query = (params.q || "").trim().slice(0, 80);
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
      <thead><tr><th>ASSET</th><th>PRICE</th><th>MARKET CAP</th><th>24H VOLUME</th><th>24H CHANGE</th><th>HOLDERS</th><th>STAGE</th></tr></thead>
      <tbody>{filteredTokens.length ? filteredTokens.map(token => <TokenRow key={token.address} token={token} />) : <tr><td colSpan={7} className="empty">{tokensResult.status === "rejected" ? "Token data is temporarily unavailable. Please refresh shortly." : query ? "No matches on this page. Try another name or ticker, or clear your search." : "No token data returned by the API."}</td></tr>}</tbody>
    </table></section>
    <div className="pagination">
      <span className="muted">{query ? `${filteredTokens.length} matches on this page` : tokenPayload ? `Showing page ${tokenPayload.page} of ${tokenPayload.pages}` : "Pagination unavailable"}</span>
      <div><a className={page <= 1 ? "page-link disabled" : "page-link"} href={previousHref} aria-disabled={page <= 1}><ArrowLeft size={14}/> Previous</a><a className={page >= lastPage ? "page-link disabled" : "page-link"} href={nextHref} aria-disabled={page >= lastPage}>Next <ArrowRight size={14}/></a></div>
    </div>
    <div className="section-head"><h2>Recent activity</h2><span className="muted section-meta"><Radio size={13} /> Awaiting trade endpoint verification</span></div>
    <section className="panel empty">The market explorer is connected. Recent buy/sell activity will be enabled once the live trade response format is confirmed.</section>
    <div className="notice">Data source: Montra public API. Server-side data cache refreshes every 30 seconds. Search currently filters the loaded page only. A dash means the source did not provide a usable value.</div>
    <footer className="footer"><span>MONTRA PULSE · INDEPENDENT ECOSYSTEM TOOL</span><span>READ-ONLY · LIVE MARKET DATA</span></footer>
  </main>;
}
