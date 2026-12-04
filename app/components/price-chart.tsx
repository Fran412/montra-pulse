"use client";

import { useMemo } from "react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { MontraCandle } from "@/types/montra";

const priceFormat = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 5 });
const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", month: "short", day: "numeric", timeZone: "UTC" });

export default function PriceChart({ candles, quoteSymbol, interval, baseHref }: { candles: MontraCandle[]; quoteSymbol: string; interval: string; baseHref: string }) {
  const data = useMemo(() => candles
    .filter((candle) => Number.isFinite(candle.t) && Number.isFinite(Number(candle.close)))
    .map((candle) => ({
      time: candle.t,
      label: timeFormat.format(new Date(candle.t)),
      close: Number(candle.close),
      high: Number(candle.high),
      low: Number(candle.low),
      trades: candle.trades,
    })), [candles]);

  if (!data.length) return <div className="empty">The API returned no usable candle prices.</div>;

  const first = data[0].close;
  const last = data[data.length - 1].close;
  const change = first > 0 ? ((last - first) / first) * 100 : 0;

  return <div className="price-chart">
    <div className="chart-summary">
      <div><span className="metric-label">LATEST CLOSE</span><strong>{priceFormat.format(last)} {quoteSymbol}</strong></div>
      <div className={change >= 0 ? "positive" : "negative"}><span className="metric-label">CHANGE IN LOADED WINDOW</span><strong>{change >= 0 ? "+" : ""}{change.toFixed(2)}%</strong></div>
      <div className="chart-timeframes">{(["1m", "5m", "15m", "1h", "4h", "1d"] as const).map((value) => <a key={value} href={`${baseHref}&interval=${value}#chart`} className={interval === value ? "timeframe active" : "timeframe"} aria-current={interval === value ? "page" : undefined}>{value}</a>)}</div>
    </div>
    <div className="chart-canvas">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 12, left: 8, bottom: 4 }}>
          <defs><linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ff8a3d" stopOpacity={0.28}/><stop offset="100%" stopColor="#ff8a3d" stopOpacity={0.01}/></linearGradient></defs>
          <CartesianGrid stroke="#202733" strokeDasharray="3 4" vertical={false}/>
          <XAxis dataKey="label" tick={{ fill: "#8993a3", fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={28}/>
          <YAxis tickFormatter={(value: number) => priceFormat.format(value)} tick={{ fill: "#8993a3", fontSize: 10 }} tickLine={false} axisLine={false} width={78} domain={["auto", "auto"]}/>
          <Tooltip
            contentStyle={{ background: "#10141b", border: "1px solid #303947", borderRadius: 8, color: "#f4f6f8", fontSize: 11 }}
            labelStyle={{ color: "#8993a3" }}
            formatter={(value) => [`${priceFormat.format(Number(value))} ${quoteSymbol}`, "Close"]}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.label || ""}
          />
          <Area type="monotone" dataKey="close" stroke="#ff8a3d" strokeWidth={2} fill="url(#priceFill)" dot={false} activeDot={{ r: 4, fill: "#ff8a3d", stroke: "#10141b", strokeWidth: 2 }}/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
    <div className="chart-caption">Each point represents a {interval} candle close · {data.length} candles returned by Montra</div>
  </div>;
}
