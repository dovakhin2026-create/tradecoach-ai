"use client";
import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, FileSpreadsheet, Check, AlertCircle } from "lucide-react";

type ParsedRow = Record<string, string>;

const BROKER_FORMATS = [
  { id: "universal", name: "Universal CSV", desc: "date, symbol, side, entry, exit, quantity" },
  { id: "metatrader", name: "MetaTrader 4/5", desc: "Auto-detect MT4/MT5 statement format" },
  { id: "binance", name: "Binance", desc: "Spot & Futures trade history" },
  { id: "ibkr", name: "Interactive Brokers", desc: "TWS Flex Query export" },
];

const COLUMN_MAP: Record<string, string> = {
  date: "date", time: "time", symbol: "symbol", ticker: "symbol", pair: "symbol",
  side: "side", direction: "side", type: "side",
  entry: "entry_price", entry_price: "entry_price", open: "entry_price", "open price": "entry_price",
  exit: "exit_price", exit_price: "exit_price", close: "exit_price", "close price": "exit_price",
  qty: "quantity", quantity: "quantity", size: "quantity", amount: "quantity", volume: "quantity",
  pnl: "pnl", profit: "pnl", "p&l": "pnl", "realized pnl": "pnl",
  fee: "fees", fees: "fees", commission: "fees",
};

function autoMapColumns(headers: string[]): Record<string, string> {
  const mapping: Record<string, string> = {};
  for (const h of headers) {
    const key = h.toLowerCase().trim();
    if (COLUMN_MAP[key]) mapping[h] = COLUMN_MAP[key];
  }
  return mapping;
}

export default function ImportPage() {
  const [format, setFormat] = useState("universal");
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [imported, setImported] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const parseCSV = useCallback((text: string) => {
    const lines = text.trim().split("\n");
    if (lines.length < 2) return;
    const h = lines[0].split(",").map(s => s.trim().replace(/"/g, ""));
    setHeaders(h);
    setMapping(autoMapColumns(h));
    const parsed: ParsedRow[] = [];
    for (let i = 1; i < Math.min(lines.length, 101); i++) {
      const vals = lines[i].split(",").map(s => s.trim().replace(/"/g, ""));
      const row: ParsedRow = {};
      h.forEach((col, idx) => { row[col] = vals[idx] || ""; });
      parsed.push(row);
    }
    setRows(parsed);
  }, []);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setImported(false);
    const reader = new FileReader();
    reader.onload = (e) => parseCSV(e.target?.result as string);
    reader.readAsText(f);
  }, [parseCSV]);

  const targetFields = ["date", "time", "symbol", "side", "entry_price", "exit_price", "quantity", "pnl", "fees"];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Import Trades</h1>

      {/* Broker format */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {BROKER_FORMATS.map(b => (
          <button
            key={b.id}
            onClick={() => setFormat(b.id)}
            className={`p-3 rounded-lg border text-left transition-colors ${format === b.id ? "border-primary bg-primary/5" : "bg-card hover:border-muted-foreground/30"}`}
          >
            <div className="text-sm font-medium">{b.name}</div>
            <div className="text-xs text-muted-foreground mt-1">{b.desc}</div>
          </button>
        ))}
      </div>

      {/* Drop zone */}
      <Card>
        <CardContent className="p-0">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
            className={`p-12 text-center border-2 border-dashed rounded-lg transition-colors cursor-pointer ${dragOver ? "border-primary bg-primary/5" : "border-border"}`}
            onClick={() => { const input = document.createElement("input"); input.type = "file"; input.accept = ".csv"; input.onchange = (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) handleFile(f); }; input.click(); }}
          >
            <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="font-medium">{file ? file.name : "Drop your CSV here or click to browse"}</p>
            <p className="text-sm text-muted-foreground mt-1">{file ? `${rows.length} rows parsed` : "Supports CSV files up to 10MB"}</p>
          </div>
        </CardContent>
      </Card>

      {/* Column mapping */}
      {headers.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Column Mapping</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {headers.map(h => (
                <div key={h} className="space-y-1">
                  <label className="text-xs text-muted-foreground">{h}</label>
                  <select
                    value={mapping[h] || ""}
                    onChange={e => setMapping(prev => ({ ...prev, [h]: e.target.value }))}
                    className="w-full h-9 rounded-md border bg-background px-2 text-sm"
                  >
                    <option value="">— skip —</option>
                    {targetFields.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                  {mapping[h] && <div className="flex items-center gap-1 text-xs text-profit"><Check className="w-3 h-3" /> mapped</div>}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preview */}
      {rows.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Preview ({rows.length} rows)</CardTitle>
              <Button
                onClick={() => setImported(true)}
                disabled={imported}
                className="gap-2"
              >
                {imported ? <><Check className="w-4 h-4" /> Imported</> : <><FileSpreadsheet className="w-4 h-4" /> Import {rows.length} Trades</>}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b">
                    {headers.map(h => <th key={h} className="text-left py-2 px-2 font-medium text-muted-foreground">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.slice(0, 10).map((row, i) => (
                    <tr key={i} className="border-b border-border/50">
                      {headers.map(h => <td key={h} className="py-1.5 px-2">{row[h]}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 10 && <p className="text-xs text-muted-foreground mt-2">...and {rows.length - 10} more rows</p>}
            </div>
          </CardContent>
        </Card>
      )}

      {imported && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-profit/10 border border-profit/20">
          <Check className="w-5 h-5 text-profit" />
          <span className="text-sm font-medium text-profit">Successfully imported {rows.length} trades!</span>
        </div>
      )}
    </div>
  );
}
