"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { mockTrades, mockInsights, getTradesInRange, calcStats, getCumulativePnl } from "@/lib/mock-data";
import { formatCurrency, formatPercent } from "@/lib/utils";
import { TrendingUp, TrendingDown, Target, BarChart3, Bot, AlertTriangle, Info, XCircle } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const periods = [
  { label: "Today", days: 1 },
  { label: "Week", days: 7 },
  { label: "Month", days: 30 },
  { label: "All", days: 9999 },
];

export default function DashboardPage() {
  const [period, setPeriod] = useState(3);
  const trades = getTradesInRange(mockTrades, periods[period].days);
  const stats = calcStats(trades);
  const cumPnl = getCumulativePnl(mockTrades);

  const statCards = [
    { label: "Total P&L", value: formatCurrency(stats.totalPnl), icon: stats.totalPnl >= 0 ? TrendingUp : TrendingDown, color: stats.totalPnl >= 0 ? "text-profit" : "text-loss" },
    { label: "Win Rate", value: formatPercent(stats.winRate), icon: Target, color: stats.winRate >= 50 ? "text-profit" : "text-loss" },
    { label: "Profit Factor", value: stats.profitFactor === Infinity ? "∞" : stats.profitFactor.toFixed(2), icon: BarChart3, color: stats.profitFactor >= 1.5 ? "text-profit" : stats.profitFactor >= 1 ? "text-yellow-500" : "text-loss" },
    { label: "Trades", value: stats.count.toString(), icon: Target, color: "text-primary" },
  ];

  const severityIcon = { info: Info, warning: AlertTriangle, danger: XCircle };
  const severityColor = { info: "text-primary", warning: "text-yellow-500", danger: "text-loss" };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {periods.map((p, i) => (
            <Button key={p.label} variant={period === i ? "default" : "ghost"} size="sm" onClick={() => setPeriod(i)} className="text-xs h-7 px-3">
              {p.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">{label}</span>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Cumulative P&L</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cumPnl}>
                  <defs>
                    <linearGradient id="pnlGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(217, 91%, 60%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(217, 33%, 17%)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(215, 20%, 55%)" }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip contentStyle={{ background: "hsl(222, 47%, 8%)", border: "1px solid hsl(217, 33%, 17%)", borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="pnl" stroke="hsl(217, 91%, 60%)" fill="url(#pnlGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* AI Insights */}
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-primary" />
              <CardTitle className="text-base">AI Insights</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockInsights.map((insight) => {
              const SevIcon = severityIcon[insight.severity];
              return (
                <div key={insight.id} className="p-3 rounded-lg bg-muted/50 border space-y-1">
                  <div className="flex items-center gap-2">
                    <SevIcon className={`w-3.5 h-3.5 ${severityColor[insight.severity]}`} />
                    <span className="text-sm font-medium">{insight.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{insight.body}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Recent Trades */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Recent Trades</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="text-left py-2 font-medium">Date</th>
                  <th className="text-left py-2 font-medium">Symbol</th>
                  <th className="text-left py-2 font-medium">Side</th>
                  <th className="text-right py-2 font-medium">Entry</th>
                  <th className="text-right py-2 font-medium">Exit</th>
                  <th className="text-right py-2 font-medium">P&L</th>
                  <th className="text-left py-2 font-medium">Emotion</th>
                </tr>
              </thead>
              <tbody>
                {trades.slice(0, 10).map((t) => (
                  <tr key={t.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-2">{t.date}</td>
                    <td className="py-2 font-medium">{t.symbol}</td>
                    <td className="py-2"><Badge variant={t.side === "long" ? "profit" : "loss"}>{t.side}</Badge></td>
                    <td className="py-2 text-right">${t.entry_price.toFixed(2)}</td>
                    <td className="py-2 text-right">${t.exit_price.toFixed(2)}</td>
                    <td className={`py-2 text-right font-medium ${t.pnl >= 0 ? "text-profit" : "text-loss"}`}>{formatCurrency(t.pnl)}</td>
                    <td className="py-2">{t.emotion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
