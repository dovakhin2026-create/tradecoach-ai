"use client";
import { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mockCoachMessages, CoachMessage, mockTrades, calcStats } from "@/lib/mock-data";
import { Bot, Send, User, Sparkles } from "lucide-react";

const quickPrompts = [
  "What are my biggest weaknesses?",
  "Am I revenge trading?",
  "Analyze my best setups",
  "How can I improve my win rate?",
];

function generateResponse(msg: string): string {
  const stats = calcStats(mockTrades);
  const lower = msg.toLowerCase();
  if (lower.includes("weakness") || lower.includes("improve")) {
    return `Based on your ${stats.count} trades, I've identified a few areas for improvement:\n\n1. **Emotional Discipline**: 28% of your losing trades were taken when you were frustrated or afraid. Consider taking a 15-min break after 2 consecutive losses.\n\n2. **Position Sizing**: Your average loss ($${stats.avgLoss.toFixed(0)}) is close to your average win ($${stats.avgWin.toFixed(0)}). Aim for a 2:1 R:R ratio.\n\n3. **Overtrading on Fridays**: Your Friday win rate is only 35% vs 58% on Tuesdays. Consider reducing size or sitting out on Fridays.`;
  }
  if (lower.includes("revenge")) {
    return `I detected **2 potential revenge trading episodes** in the last 30 days:\n\n📅 **Feb 15**: After a -$340 loss on TSLA, you immediately entered 3 trades within 20 minutes, all with larger position sizes. Net result: -$890.\n\n📅 **Feb 8**: Similar pattern after a stop-out on EUR/USD. 4 rapid trades, increasing size each time.\n\n**Recommendation**: Implement a mandatory 30-minute cooldown after any loss exceeding $200. Your win rate drops from 54% to 28% when trading within 10 minutes of a loss.`;
  }
  if (lower.includes("setup") || lower.includes("best")) {
    return `Your top-performing setups:\n\n🥇 **Breakout** — 67% win rate, avg +$180/trade\n🥈 **Pullback** — 61% win rate, avg +$145/trade\n🥉 **Trend Following** — 58% win rate, avg +$120/trade\n\n⚠️ **Avoid**: Reversal setups (38% win rate, avg -$95/trade). You're fighting the trend too often.\n\nFocus 80% of your capital on Breakout and Pullback setups for maximum edge.`;
  }
  if (lower.includes("win rate")) {
    return `Your current win rate is **${stats.winRate.toFixed(1)}%**. Here's how to push it higher:\n\n1. **Time Filter**: Trade only 9:30-11:30 AM. Your win rate is 65% in that window vs 42% in the afternoon.\n\n2. **Setup Selection**: Stick to Breakout & Pullback setups (see above).\n\n3. **Confidence Filter**: When your self-rated confidence is 4-5, your win rate is 71%. When it's 1-2, it drops to 33%. Trust your gut — if you're not confident, skip the trade.\n\nImplementing these 3 filters alone could push your win rate above 60%.`;
  }
  return `I've analyzed your trading data (${stats.count} trades, ${stats.winRate.toFixed(1)}% win rate, ${stats.profitFactor.toFixed(2)} profit factor).\n\nThat's a great question. Based on your recent performance, I'd suggest focusing on your strongest setups during your most profitable hours. Would you like me to dive deeper into any specific aspect of your trading?`;
}

export default function CoachPage() {
  const [messages, setMessages] = useState<CoachMessage[]>(mockCoachMessages);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = (text: string) => {
    if (!text.trim()) return;
    const userMsg: CoachMessage = { id: Date.now().toString(), role: "user", content: text.trim(), created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const response = generateResponse(text);
      const aiMsg: CoachMessage = { id: (Date.now() + 1).toString(), role: "assistant", content: response, created_at: new Date().toISOString() };
      setMessages(prev => [...prev, aiMsg]);
      setTyping(false);
    }, 1200);
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="p-6 pb-3 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <Bot className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold">AI Trading Coach</h1>
            <p className="text-xs text-muted-foreground">Powered by your trading data • {mockTrades.length} trades analyzed</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map(m => (
          <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-primary" />
              </div>
            )}
            <div className={`max-w-[70%] rounded-lg px-4 py-3 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-card border"}`}>
              <div className="whitespace-pre-wrap">{m.content.split("**").map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : part)}</div>
            </div>
            {m.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        {typing && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-card border rounded-lg px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-6 pb-2 flex gap-2 overflow-x-auto">
        {quickPrompts.map(p => (
          <button key={p} onClick={() => send(p)} className="shrink-0 px-3 py-1.5 rounded-full border text-xs hover:bg-muted transition-colors flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-primary" /> {p}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-4 border-t">
        <form onSubmit={e => { e.preventDefault(); send(input); }} className="flex gap-2">
          <Input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask your AI coach..." className="flex-1" />
          <Button type="submit" size="icon" disabled={!input.trim() || typing}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
