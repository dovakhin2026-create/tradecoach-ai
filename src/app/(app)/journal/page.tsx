"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockTrades, Trade } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";
import { Search, X, ArrowUpDown } from "lucide-react";

const emotionOptions = ["😤 Frustré", "😰 Peur", "🤑 Cupide", "😎 Confiant", "😐 Neutre"];

export default function JournalPage() {
  const [search, setSearch] = useState("");
  const [sideFilter, setSideFilter] = useState<string>("all");
  const [emotionFilter, setEmotionFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Trade | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [emotions, setEmotions] = useState<Record<string, string>>({});

  const filtered = mockTrades.filter(t => {
    if (search && !t.symbol.toLowerCase().includes(search.toLowerCase()) && !t.date.includes(search)) return false;
    if (sideFilter !== "all" && t.side !== sideFilter) return false;
    const emo = emotions[t.id] || t.emotion;
    if (emotionFilter !== "all" && !emo.includes(emotionFilter)) return false;
    return true;
  });

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Trade Journal</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search symbol or date..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <select value={sideFilter} onChange={e => setSideFilter(e.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm">
          <option value="all">All sides</option>
          <option value="long">Long</option>
          <option value="short">Short</option>
        </select>
        <select value={emotionFilter} onChange={e => setEmotionFilter(e.target.value)} className="h-10 rounded-md border bg-background px-3 text-sm">
          <option value="all">All emotions</option>
          {emotionOptions.map(e => <option key={e} value={e.split(" ")[1]}>{e}</option>)}
        </select>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Trade list */}
        <div className="md:col-span-2 space-y-2">
          <div className="text-sm text-muted-foreground mb-2">{filtered.length} trades</div>
          {filtered.map(t => (
            <div
              key={t.id}
              onClick={() => setSelected(t)}
              className={`p-3 rounded-lg border cursor-pointer transition-colors ${selected?.id === t.id ? "border-primary bg-primary/5" : "bg-card hover:border-muted-foreground/30"}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div>
                    <span className="font-medium">{t.symbol}</span>
                    <Badge variant={t.side === "long" ? "profit" : "loss"} className="ml-2 text-[10px]">{t.side}</Badge>
                  </div>
                </div>
                <span className={`font-medium ${t.pnl >= 0 ? "text-profit" : "text-loss"}`}>{formatCurrency(t.pnl)}</span>
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span>{t.date} {t.time}</span>
                <span>{t.setup_type}</span>
                <span>{emotions[t.id] || t.emotion}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Detail panel */}
        <div>
          {selected ? (
            <Card className="sticky top-6">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{selected.symbol} <Badge variant={selected.side === "long" ? "profit" : "loss"}>{selected.side}</Badge></CardTitle>
                  <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setSelected(null)}><X className="w-4 h-4" /></Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Date</span><div>{selected.date} {selected.time}</div></div>
                  <div><span className="text-muted-foreground">Market</span><div className="capitalize">{selected.market}</div></div>
                  <div><span className="text-muted-foreground">Entry</span><div>${selected.entry_price.toFixed(2)}</div></div>
                  <div><span className="text-muted-foreground">Exit</span><div>${selected.exit_price.toFixed(2)}</div></div>
                  <div><span className="text-muted-foreground">Quantity</span><div>{selected.quantity}</div></div>
                  <div><span className="text-muted-foreground">Duration</span><div>{selected.duration_min}m</div></div>
                  <div><span className="text-muted-foreground">Fees</span><div>${selected.fees.toFixed(2)}</div></div>
                  <div><span className="text-muted-foreground">Setup</span><div>{selected.setup_type}</div></div>
                  <div className="col-span-2">
                    <span className="text-muted-foreground">P&L</span>
                    <div className={`text-xl font-bold ${selected.pnl >= 0 ? "text-profit" : "text-loss"}`}>{formatCurrency(selected.pnl)}</div>
                  </div>
                </div>

                {/* Emotions */}
                <div>
                  <span className="text-sm text-muted-foreground">Emotion</span>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {emotionOptions.map(e => (
                      <button
                        key={e}
                        onClick={() => setEmotions(prev => ({ ...prev, [selected.id]: e }))}
                        className={`px-2 py-1 rounded text-xs border transition-colors ${(emotions[selected.id] || selected.emotion) === e ? "border-primary bg-primary/10" : "border-border hover:border-muted-foreground/50"}`}
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Confidence */}
                <div>
                  <span className="text-sm text-muted-foreground">Confidence: {selected.confidence}/5</span>
                  <div className="flex gap-1 mt-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`w-8 h-2 rounded-full ${i <= selected.confidence ? "bg-primary" : "bg-muted"}`} />
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <span className="text-sm text-muted-foreground">Notes</span>
                  <textarea
                    className="mt-1 w-full h-24 rounded-md border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Add post-trade notes..."
                    value={notes[selected.id] || selected.notes}
                    onChange={e => setNotes(prev => ({ ...prev, [selected.id]: e.target.value }))}
                  />
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                <p className="text-sm">Select a trade to view details</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
