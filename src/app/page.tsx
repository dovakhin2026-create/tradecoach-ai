"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Bot, BookOpen, Check, ArrowRight, TrendingUp, Shield, Zap } from "lucide-react";

const features = [
  { icon: BookOpen, title: "Smart Journal", desc: "Track every trade with emotions, notes, and screenshots. Auto-detect patterns in your behavior." },
  { icon: Bot, title: "AI Coach", desc: "Get personalized coaching based on your actual trading data. Detect tilt, FOMO, and revenge trading." },
  { icon: BarChart3, title: "Deep Analytics", desc: "Win rate by day, hour, symbol. Streak analysis, R:R distribution, and performance heatmaps." },
];

const plans = [
  { name: "Free", price: "$0", period: "/forever", features: ["50 trades/month", "Basic analytics", "CSV import", "Community support"], cta: "Start Free", highlight: false },
  { name: "Pro", price: "$19", period: "/month", features: ["Unlimited trades", "AI Coach (GPT-4)", "Advanced analytics", "Tilt detection", "Priority support"], cta: "Go Pro", highlight: true },
  { name: "Premium", price: "$39", period: "/month", features: ["Everything in Pro", "Custom AI prompts", "API access", "Team features", "1-on-1 onboarding"], cta: "Go Premium", highlight: false },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-sm">TC</div>
            <span className="font-bold text-lg">TradeCoach <span className="text-primary">AI</span></span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">Login</Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm">Start Free</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 py-24 md:py-32 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm mb-6">
          <Zap className="w-3.5 h-3.5" /> AI-Powered Trading Journal
        </div>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
          Your AI <span className="text-primary">Trading Coach</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Stop losing money to emotions. TradeCoach AI analyzes your trades, detects psychological patterns, and coaches you to become consistently profitable.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/dashboard">
            <Button size="lg" className="gap-2">
              Start Free <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="#features">
            <Button variant="outline" size="lg">See Features</Button>
          </Link>
        </div>
        <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Check className="w-4 h-4 text-profit" /> No credit card</span>
          <span className="flex items-center gap-1"><Check className="w-4 h-4 text-profit" /> 50 free trades</span>
          <span className="flex items-center gap-1"><Check className="w-4 h-4 text-profit" /> Setup in 2 min</span>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y bg-card/50">
        <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-3 gap-8 text-center">
          <div><div className="text-2xl md:text-3xl font-bold text-primary">2,400+</div><div className="text-sm text-muted-foreground">Active Traders</div></div>
          <div><div className="text-2xl md:text-3xl font-bold text-profit">+23%</div><div className="text-sm text-muted-foreground">Avg. Performance Gain</div></div>
          <div><div className="text-2xl md:text-3xl font-bold">1.2M+</div><div className="text-sm text-muted-foreground">Trades Analyzed</div></div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-4 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">Everything you need to level up</h2>
        <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">From journaling to AI coaching, TradeCoach gives you the edge that separates profitable traders from the rest.</p>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="bg-card hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-6xl mx-auto px-4 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">Simple, transparent pricing</h2>
        <p className="text-center text-muted-foreground mb-12">Start free. Upgrade when you&apos;re ready.</p>
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {plans.map((plan) => (
            <Card key={plan.name} className={plan.highlight ? "border-primary bg-card relative" : "bg-card"}>
              {plan.highlight && <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-primary text-primary-foreground text-xs font-medium rounded-full">Most Popular</div>}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <div className="mt-2"><span className="text-3xl font-bold">{plan.price}</span><span className="text-muted-foreground text-sm">{plan.period}</span></div>
              </CardHeader>
              <CardContent className="space-y-3">
                {plan.features.map(f => (
                  <div key={f} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-profit shrink-0" /> {f}
                  </div>
                ))}
                <Link href="/dashboard" className="block mt-4">
                  <Button className="w-full" variant={plan.highlight ? "default" : "outline"}>{plan.cta}</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center font-bold text-xs">TC</div>
            TradeCoach AI
          </div>
          <div>© 2026 TradeCoach AI. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
