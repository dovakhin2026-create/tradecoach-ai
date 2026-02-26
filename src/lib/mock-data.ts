export interface Trade {
  id: string;
  date: string;
  time: string;
  symbol: string;
  market: string;
  side: "long" | "short";
  entry_price: number;
  exit_price: number;
  quantity: number;
  pnl: number;
  fees: number;
  duration_min: number;
  setup_type: string;
  emotion: string;
  confidence: number;
  notes: string;
  screenshot_url: string | null;
}

export interface Insight {
  id: string;
  type: string;
  title: string;
  body: string;
  severity: "info" | "warning" | "danger";
  created_at: string;
  read: boolean;
}

export interface CoachMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

const symbols = ["AAPL", "TSLA", "BTC/USD", "ETH/USD", "EUR/USD", "SPY", "NVDA", "AMZN", "GBP/JPY", "GOLD"];
const markets = ["stocks", "crypto", "forex", "stocks", "stocks", "crypto", "forex", "futures", "stocks", "commodities"];
const emotions = ["😎 Confiant", "😐 Neutre", "😤 Frustré", "😰 Peur", "🤑 Cupide"];
const setups = ["Breakout", "Pullback", "Reversal", "Trend Following", "Range", "Scalp", "Momentum"];

function rand(min: number, max: number) { return Math.random() * (max - min) + min; }
function randInt(min: number, max: number) { return Math.floor(rand(min, max)); }
function pick<T>(arr: T[]): T { return arr[randInt(0, arr.length)]; }
function uuid() { return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); }

function generateTrades(count: number): Trade[] {
  const trades: Trade[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    const daysAgo = randInt(0, 60);
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    const symIdx = randInt(0, symbols.length);
    const side = Math.random() > 0.5 ? "long" : "short" as const;
    const entry = parseFloat(rand(10, 5000).toFixed(2));
    const pctMove = rand(-0.05, 0.07);
    const exit = parseFloat((entry * (1 + (side === "long" ? pctMove : -pctMove))).toFixed(2));
    const qty = parseFloat(rand(1, 100).toFixed(2));
    const pnl = parseFloat(((exit - entry) * qty * (side === "long" ? 1 : -1)).toFixed(2));
    trades.push({
      id: uuid(),
      date: d.toISOString().split("T")[0],
      time: `${String(randInt(8, 22)).padStart(2, "0")}:${String(randInt(0, 60)).padStart(2, "0")}`,
      symbol: symbols[symIdx],
      market: markets[symIdx],
      side,
      entry_price: entry,
      exit_price: exit,
      quantity: qty,
      pnl,
      fees: parseFloat(rand(0.5, 15).toFixed(2)),
      duration_min: randInt(2, 480),
      setup_type: pick(setups),
      emotion: pick(emotions),
      confidence: randInt(1, 6),
      notes: "",
      screenshot_url: null,
    });
  }
  return trades.sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
}

export const mockTrades = generateTrades(85);

export const mockInsights: Insight[] = [
  { id: "1", type: "pattern", title: "Morning Edge Detected", body: "Your win rate is 72% on trades taken before 10:00 AM vs 45% after 2:00 PM. Consider focusing on morning sessions.", severity: "info", created_at: new Date().toISOString(), read: false },
  { id: "2", type: "tilt", title: "Possible Tilt Detected", body: "You took 5 consecutive losing trades yesterday, each with increasing position size. This is a classic revenge trading pattern.", severity: "danger", created_at: new Date().toISOString(), read: false },
  { id: "3", type: "tip", title: "Risk Management Improvement", body: "Your average winner is 1.8R but your average loser is 1.2R. Tightening stops could improve your profit factor from 1.4 to 1.8.", severity: "warning", created_at: new Date().toISOString(), read: false },
];

export const mockCoachMessages: CoachMessage[] = [
  { id: "1", role: "assistant", content: "Welcome to TradeCoach AI! I've analyzed your recent trading data. I notice you have 85 trades over the last 60 days. Would you like me to start with a performance overview or dive into specific patterns I've detected?", created_at: new Date(Date.now() - 3600000).toISOString() },
];

// Aggregation helpers
export function getTradesInRange(trades: Trade[], days: number): Trade[] {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split("T")[0];
  return trades.filter(t => t.date >= cutoffStr);
}

export function calcStats(trades: Trade[]) {
  if (trades.length === 0) return { totalPnl: 0, winRate: 0, profitFactor: 0, count: 0, wins: 0, losses: 0, avgWin: 0, avgLoss: 0 };
  const wins = trades.filter(t => t.pnl > 0);
  const losses = trades.filter(t => t.pnl <= 0);
  const grossProfit = wins.reduce((s, t) => s + t.pnl, 0);
  const grossLoss = Math.abs(losses.reduce((s, t) => s + t.pnl, 0));
  return {
    totalPnl: trades.reduce((s, t) => s + t.pnl, 0),
    winRate: (wins.length / trades.length) * 100,
    profitFactor: grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? Infinity : 0,
    count: trades.length,
    wins: wins.length,
    losses: losses.length,
    avgWin: wins.length > 0 ? grossProfit / wins.length : 0,
    avgLoss: losses.length > 0 ? grossLoss / losses.length : 0,
  };
}

export function getCumulativePnl(trades: Trade[]): { date: string; pnl: number }[] {
  const sorted = [...trades].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  let cum = 0;
  const byDate: Record<string, number> = {};
  for (const t of sorted) {
    cum += t.pnl;
    byDate[t.date] = cum;
  }
  return Object.entries(byDate).map(([date, pnl]) => ({ date, pnl: parseFloat(pnl.toFixed(2)) }));
}
