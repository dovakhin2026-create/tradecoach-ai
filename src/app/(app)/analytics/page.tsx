"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { mockTrades } from "@/lib/mock-data";
import { formatPercent } from "@/lib/utils";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, PieChart, Pie } from "recharts";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // 8-22

function winRateByDay() {
  const byDay: Record<string, { wins: number; total: number }> = {};
  DAYS.forEach(d => { byDay[d] = { wins: 0, total: 0 }; });
  mockTrades.forEach(t => {
    const day = DAYS[new Date(t.date).getDay()];
    byDay[day].total++;
    if (t.pnl > 0) byDay[day].wins++;
  });
  return DAYS.map(d => ({ day: d, winRate: byDay[d].total > 0 ? (byDay[d].wins / byDay[d].total) * 100 : 0, total: byDay[d].total }));
}

function pnlByHour() {
  const byHour: Record<number, number> = {};
  HOURS.forEach(h => { byHour[h] = 0; });
  mockTrades.forEach(t => {
    const h = parseInt(t.time.split(":")[0]);
    if (byHour[h] !== undefined) byHour[h] += t.pnl;
  });
  return HOURS.map(h => ({ hour: `${h}:00`, pnl: parseFloat(byHour[h].toFixed(2)) }));
}

function perfBySymbol() {
  const bySymbol: Record<string, { pnl: number; count: number; wins: number }> = {};
  mockTrades.forEach(t => {
    if (!bySymbol[t.symbol]) bySymbol[t.symbol] = { pnl: 0, count: 0, wins: 0 };
    bySymbol[t.symbol].pnl += t.pnl;
    bySymbol[t.symbol].count++;
    if (t.pnl > 0) bySymbol[t.symbol].wins++;
  });
  return Object.entries(bySymbol)
    .map(([symbol, d]) => ({ symbol, pnl: parseFloat(d.pnl.toFixed(2)), count: d.count, winRate: (d.wins / d.count) * 100 }))
    .sort((a, b) => b.pnl - a.pnl);
}

function streakAnalysis() {
  const sorted = [...mockTrades].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  let maxWin = 0, maxLoss = 0, curWin = 0, curLoss = 0;
  const streaks: { type: string; length: number }[] = [];
  let currentType = "";
  let currentLen = 0;
  for (const t of sorted) {
    if (t.pnl > 0) {
      curWin++; curLoss = 0;
      if (currentType === "win") { currentLen++; } else { if (currentLen > 0) streaks.push({ type: currentType, length: currentLen }); currentType = "win"; currentLen = 1; }
      maxWin = Math.max(maxWin, curWin);
    } else {
      curLoss++; curWin = 0;
      if (currentType === "loss") { currentLen++; } else { if (currentLen > 0) streaks.push({ type: currentType, length: currentLen }); currentType = "loss"; currentLen = 1; }
      maxLoss = Math.max(maxLoss, curLoss);
    }
  }
  if (currentLen > 0) streaks.push({ type: currentType, length: currentLen });
  return { maxWin, maxLoss, streaks };
}

function rrDistribution() {
  const buckets = [
    { label: "<0.5", min: -Infinity, max: 0.5, count: 0 },
    { label: "0.5-1", min: 0.5, max: 1, count: 0 },
    { label: "1-1.5", min: 1, max: 1.5, count: 0 },
    { label: "1.5-2", min: 1.5, max: 2, count: 0 },
    { label: "2-3", min: 2, max: 3, count: 0 },
    { label: "3+", min: 3, max: Infinity, count: 0 },
  ];
  const avgLoss = Math.abs(mockTrades.filter(t => t.pnl < 0).reduce((s, t) => s + t.pnl, 0) / mockTrades.filter(t => t.pnl < 0).length) || 1;
  mockTrades.filter(t => t.pnl > 0).forEach(t => {
    const rr = t.pnl / avgLoss;
    const b = buckets.find(b => rr >= b.min && rr < b.max);
    if (b) b.count++;
  });
  return buckets;
}

export default function AnalyticsPage() {
  const dayData = winRateByDay();
  const hourData = pnlByHour();
  const symbolData = perfBySymbol();
  const { maxWin, maxLoss } = streakAnalysis();
  const rrData = rrDistribution();

  const tooltipStyle = { background: "hsl(222, 47%, 8%)", border: "1px solid hsl(217, 33%, 17%)", borderRadius: 8, fontSize: 12 };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Analytics</h1>

      {/* Streak cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Best Win Streak</div><div className="text-2xl font-bold text-profit">{maxWin}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Worst Loss Streak</div><div className="text-2xl font-bold text-loss">{maxLoss}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Total Trades</div><div className="text-2xl font-bold">{mockTrades.length}</div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-sm text-muted-foreground">Avg Trade Duration</div><div className="text-2xl font-bold">{Math.round(mockTrades.reduce((s, t) => s + t.duration_min, 0) / mockTrades.length)}m</div></CardContent></Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Win rate by day */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Win Rate by Day</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dayData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 17%)" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} tickFormatter={v => `${v}%`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v.toFixed(1)}%`, "Win Rate"]} />
                  <Bar dataKey="winRate" radius={[4, 4, 0, 0]}>
                    {dayData.map((d, i) => <Cell key={i} fill={d.winRate >= 50 ? "#22c55e" : "#ef4444"} opacity={0.8} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* P&L by hour */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">P&L by Hour</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 17%)" />
                  <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "hsl(215, 20%, 55%)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} tickFormatter={v => `$${v}`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`$${v.toFixed(2)}`, "P&L"]} />
                  <Bar dataKey="pnl" radius={[4, 4, 0, 0]}>
                    {hourData.map((d, i) => <Cell key={i} fill={d.pnl >= 0 ? "#22c55e" : "#ef4444"} opacity={0.8} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Performance by symbol */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Performance by Symbol</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {symbolData.map(s => (
                <div key={s.symbol} className="flex items-center justify-between py-1.5 border-b border-border/50">
                  <div>
                    <span className="font-medium text-sm">{s.symbol}</span>
                    <span className="text-xs text-muted-foreground ml-2">{s.count} trades</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-muted-foreground">{formatPercent(s.winRate)} WR</span>
                    <span className={`text-sm font-medium ${s.pnl >= 0 ? "text-profit" : "text-loss"}`}>
                      {s.pnl >= 0 ? "+" : ""}${s.pnl.toFixed(0)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* R:R Distribution */}
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">R:R Distribution (Winners)</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={rrData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 17%)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="count" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} opacity={0.8} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
