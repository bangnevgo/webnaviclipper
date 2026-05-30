"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  Flame,
  Brain,
  Target,
  Zap,
} from "lucide-react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from "recharts";
import { Card } from "@/components/ui/card";
import type { ClipData } from "@/lib/ai-clipper/data";

interface AnalyticsDashboardProps {
  clips: ClipData[];
}

export function AnalyticsDashboard({ clips }: AnalyticsDashboardProps) {
  if (clips.length === 0) return null;

  // Compute analytics
  const avgScore = Math.round(clips.reduce((s, c) => s + c.score, 0) / clips.length);
  const avgHook = Math.round(clips.reduce((s, c) => s + c.diagnostics.hook, 0) / clips.length);
  const avgPacing = Math.round(clips.reduce((s, c) => s + c.diagnostics.pacing, 0) / clips.length);
  const avgRelevance = Math.round(clips.reduce((s, c) => s + c.diagnostics.relevance, 0) / clips.length);
  const viralCount = clips.filter((c) => c.category === "viral").length;
  const deepCount = clips.filter((c) => c.category === "deep").length;

  // Radar chart data
  const radarData = [
    { metric: "Hook", value: avgHook, fullMark: 100 },
    { metric: "Pacing", value: avgPacing, fullMark: 100 },
    { metric: "Relevansi", value: avgRelevance, fullMark: 100 },
    { metric: "Skor", value: avgScore, fullMark: 100 },
  ];

  // Bar chart data
  const barData = clips.map((clip, i) => ({
    name: `Klip ${i + 1}`,
    score: clip.score,
    category: clip.category,
  }));

  const BAR_COLORS = clips.map((c) =>
    c.category === "viral" ? "#8b5cf6" : "#06b6d4"
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      {/* Section Header */}
      <div className="flex items-center gap-3">
        <div className="w-1 h-5 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Analitik Klip
        </h3>
        <BarChart3 className="w-4 h-4 text-violet-400/60" />
      </div>

      {/* AI INSIGHTS header */}
      <div className="text-center py-2">
        <h2 className="text-2xl font-black animated-gradient-text">AI INSIGHTS</h2>
      </div>

      {/* Viral Potential Score Ring */}
      <div className="flex justify-center">
        <div className="relative w-32 h-32">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" fill="none" stroke="oklch(1 0 0 / 8%)" strokeWidth="8" />
            <circle
              cx="60" cy="60" r="52"
              fill="none"
              stroke="url(#viralGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(avgScore / 100) * 326.73} 326.73`}
              className="score-ring-animate"
            />
            <defs>
              <linearGradient id="viralGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="50%" stopColor="#d946ef" />
                <stop offset="100%" stopColor="#06b6d4" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-black gradient-text">{avgScore}</span>
            <span className="text-[10px] text-muted-foreground/60 uppercase tracking-wider">Viral Potential</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          icon={<Target className="w-8 h-8 text-violet-400" />}
          label="Rata-rata Skor"
          value={avgScore}
          suffix=""
          color="violet"
          trend="up"
        />
        <StatCard
          icon={<Zap className="w-8 h-8 text-amber-400" />}
          label="Total Klip"
          value={clips.length}
          suffix=" klip"
          color="amber"
          trend="up"
        />
        <StatCard
          icon={<Flame className="w-8 h-8 text-rose-400" />}
          label="Klip Viral"
          value={viralCount}
          suffix=""
          color="rose"
          trend="up"
        />
        <StatCard
          icon={<Brain className="w-8 h-8 text-cyan-400" />}
          label="Klip Deep"
          value={deepCount}
          suffix=""
          color="cyan"
          trend="down"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Radar Chart */}
        <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/40">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Profil Viralitas Rata-rata
          </h4>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="oklch(1 0 0 / 8%)" />
                <PolarAngleAxis
                  dataKey="metric"
                  tick={{ fill: "oklch(0.6 0.02 270)", fontSize: 11 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={false}
                  axisLine={false}
                />
                <Radar
                  name="Metrik"
                  dataKey="value"
                  stroke="#8b5cf6"
                  fill="#8b5cf6"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Bar Chart */}
        <Card className="p-4 bg-card/50 backdrop-blur-sm border-border/40">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Perbandingan Skor Klip
          </h4>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 6%)" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "oklch(0.6 0.02 270)", fontSize: 10 }}
                  axisLine={{ stroke: "oklch(1 0 0 / 10%)" }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: "oklch(0.6 0.02 270)", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {barData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={BAR_COLORS[index]} fillOpacity={0.7} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

function StatCard({
  icon,
  label,
  value,
  suffix,
  color,
  trend,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  suffix: string;
  color: string;
  trend: "up" | "down";
}) {
  const colorClasses: Record<string, string> = {
    violet: "border-violet-500/20 bg-violet-500/5",
    amber: "border-amber-500/20 bg-amber-500/5",
    rose: "border-rose-500/20 bg-rose-500/5",
    cyan: "border-cyan-500/20 bg-cyan-500/5",
  };

  const textClasses: Record<string, string> = {
    violet: "text-violet-400",
    amber: "text-amber-400",
    rose: "text-rose-400",
    cyan: "text-cyan-400",
  };

  const glowClasses: Record<string, string> = {
    violet: "shadow-[0_0_20px_rgba(139,92,246,0.2)]",
    amber: "shadow-[0_0_20px_rgba(245,158,11,0.2)]",
    rose: "shadow-[0_0_20px_rgba(244,63,94,0.2)]",
    cyan: "shadow-[0_0_20px_rgba(6,182,212,0.2)]",
  };

  const iconBgClasses: Record<string, string> = {
    violet: "bg-violet-500/15",
    amber: "bg-amber-500/15",
    rose: "bg-rose-500/15",
    cyan: "bg-cyan-500/15",
  };

  return (
    <Card className={`p-4 border ${colorClasses[color] || ""} ${glowClasses[color] || ""}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-10 h-10 rounded-full ${iconBgClasses[color] || ""} flex items-center justify-center`}>
          {icon}
        </div>
        <span className="text-[10px] text-muted-foreground/70 uppercase tracking-wider font-semibold">
          {label}
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-4xl font-black ${textClasses[color] || ""}`}>
          {value}
        </span>
        {suffix && (
          <span className="text-xs text-muted-foreground/50">{suffix}</span>
        )}
        <span className={`text-sm font-bold ${trend === "up" ? "text-emerald-400" : "text-rose-400"}`}>
          {trend === "up" ? "↑" : "↓"}
        </span>
      </div>
    </Card>
  );
}
