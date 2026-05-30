"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Sparkles,
  Scissors,
  Download,
  Brain,
  Flame,
  Clock,
  TrendingUp,
  Trash2,
  CheckSquare,
  Square,
  CheckCheck,
  XSquare,
  Trash,
  GripVertical,
  ArrowRight,
} from "lucide-react";
import { ClipThumbnail } from "./clip-thumbnail";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { ClipData } from "@/lib/ai-clipper/data";
import { formatTime } from "@/lib/ai-clipper/utils";

interface ClipsGridProps {
  clips: ClipData[];
  selectedIndexes: Set<number>;
  videoUrl: string;
  onEditClip: (index: number) => void;
  onExportClip: (index: number) => void;
  onToggleSelection: (index: number) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onDeleteClip: (index: number) => void;
  onDeleteSelected: () => void;
  onBulkExport: () => void;
}

export function ClipsGrid({
  clips,
  selectedIndexes,
  videoUrl,
  onEditClip,
  onExportClip,
  onToggleSelection,
  onSelectAll,
  onDeselectAll,
  onDeleteClip,
  onDeleteSelected,
  onBulkExport,
}: ClipsGridProps) {
  const hasSelection = selectedIndexes.size > 0;

  if (clips.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-24 text-center dot-pattern rounded-2xl"
      >
        <div className="w-24 h-24 mx-auto rounded-2xl bg-violet-500/10 flex items-center justify-center mb-6 border border-violet-500/20 float-animation">
          <Scissors className="w-12 h-12 text-violet-400/40" />
        </div>
        <p className="text-3xl font-black animated-gradient-text mb-3">
          NO CLIPS YET
        </p>
        <p className="text-base text-muted-foreground/60 max-w-md">
          Scan your video with AI to discover viral moments
        </p>
        <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors cursor-pointer">
          <Sparkles className="w-4 h-4" />
          Start Scanning
          <ArrowRight className="w-4 h-4" />
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with bulk actions */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Klip AI Terdeteksi
          </h3>
          <Badge
            variant="secondary"
            className="text-xs font-mono bg-violet-500/10 text-violet-400 border-violet-500/20"
          >
            {clips.length}
          </Badge>

          {/* Score legend */}
          <div className="hidden sm:flex items-center gap-2 ml-2 text-[10px] text-muted-foreground/50">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Skor Tinggi (90+)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Skor Baik (70-89)
            </span>
          </div>
        </div>

        {/* Bulk action buttons */}
        <div className="flex items-center gap-1.5">
          {hasSelection && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-1.5"
            >
              <Button
                size="sm"
                variant="outline"
                onClick={onBulkExport}
                className="h-8 text-xs border-cyan-500/30 hover:bg-cyan-500/10 hover:text-cyan-300"
              >
                <Download className="w-3 h-3 mr-1" />
                Ekspor {selectedIndexes.size} Klip
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={onDeleteSelected}
                className="h-8 text-xs border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
              >
                <Trash className="w-3 h-3 mr-1" />
                Hapus
              </Button>
            </motion.div>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={hasSelection ? onDeselectAll : onSelectAll}
            className="h-8 text-xs text-muted-foreground hover:text-foreground"
            aria-label={hasSelection ? "Batal pilih semua" : "Pilih semua"}
          >
            {hasSelection ? (
              <>
                <XSquare className="w-3.5 h-3.5 mr-1" />
                Batal
              </>
            ) : (
              <>
                <CheckCheck className="w-3.5 h-3.5 mr-1" />
                Pilih Semua
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Clips grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {clips.map((clip, index) => (
          <ClipCard
            key={`${clip.title}-${index}`}
            clip={clip}
            index={index}
            videoUrl={videoUrl}
            isSelected={selectedIndexes.has(index)}
            onEdit={() => onEditClip(index)}
            onExport={() => onExportClip(index)}
            onToggleSelect={() => onToggleSelection(index)}
            onDelete={() => onDeleteClip(index)}
          />
        ))}
      </div>
    </div>
  );
}

function ClipCard({
  clip,
  index,
  videoUrl,
  isSelected,
  onEdit,
  onExport,
  onToggleSelect,
  onDelete,
}: {
  clip: ClipData;
  index: number;
  videoUrl: string;
  isSelected: boolean;
  onEdit: () => void;
  onExport: () => void;
  onToggleSelect: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isHighScore = clip.score >= 90;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4, ease: "easeOut" }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <Card className={`overflow-hidden bg-card/50 backdrop-blur-sm transition-all duration-300 group relative card-hover-lift ${
        isSelected 
          ? "border-violet-500/60 ring-1 ring-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.15)]" 
          : hovered 
            ? "border-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.1)]" 
            : "border-border/40"
      }`}>
        {/* Drag handle indicator */}
        <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-40 transition-opacity">
          <GripVertical className="w-4 h-4 text-muted-foreground" />
        </div>

        {/* Thumbnail area with video preview */}
        <div className="relative h-44 bg-black overflow-hidden">
          {/* Video thumbnail preview */}
          <ClipThumbnail
            videoUrl={videoUrl}
            clipStart={clip.start}
            clipEnd={clip.end}
            className="absolute inset-0 z-0"
          />

          {/* Decorative grid pattern overlay */}
          <div className="absolute inset-0 opacity-10 z-[1] pointer-events-none" style={{
            backgroundImage: "radial-gradient(circle at 1px 1px, rgba(139,92,246,0.3) 1px, transparent 0)",
            backgroundSize: "16px 16px"
          }} />

          {/* Animated glow on hover */}
          {hovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-gradient-to-br from-violet-500/5 to-cyan-500/5 z-[1] pointer-events-none"
            />
          )}

          {/* Category icon (shown when video hasn't loaded yet) */}
          <div className="absolute inset-0 flex items-center justify-center z-[1] pointer-events-none">
            {clip.category === "viral" ? (
              <Flame className="w-18 h-18 text-violet-400/20" />
            ) : (
              <Brain className="w-18 h-18 text-cyan-400/20" />
            )}
          </div>

          {/* Selection checkbox */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect();
            }}
            className="absolute top-3 left-3 z-10 w-6 h-6 rounded-md flex items-center justify-center transition-colors hover:scale-110"
            aria-label={isSelected ? "Batal pilih klip" : "Pilih klip"}
            aria-pressed={isSelected}
          >
            {isSelected ? (
              <div className="w-6 h-6 rounded-md bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
                <CheckSquare className="w-4 h-4 text-white" />
              </div>
            ) : (
              <div className="w-6 h-6 rounded-md bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Square className="w-3.5 h-3.5 text-white/60" />
              </div>
            )}
          </button>

          {/* Score badge */}
          <Badge
            className={`absolute top-3 right-10 font-mono text-base font-bold px-4 py-1.5 ${
              isHighScore
                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.2)]"
                : "bg-amber-500/20 text-amber-400 border-amber-500/30"
            }`}
          >
            <TrendingUp className="w-4 h-4 mr-1" />
            {clip.score}
          </Badge>

          {/* Category badge */}
          <Badge
            className={`absolute top-3 left-12 text-xs px-2.5 py-0.5 ${
              clip.category === "viral"
                ? "bg-violet-500/20 text-violet-300 border-violet-500/30"
                : "bg-cyan-500/20 text-cyan-300 border-cyan-500/30"
            }`}
          >
            {clip.category === "viral" ? "🔥 Viral" : "💡 Deep"}
          </Badge>

          {/* Time range */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs font-mono text-white/70 bg-black/40 backdrop-blur-sm px-2 py-1 rounded">
            <Clock className="w-3.5 h-3.5" />
            {formatTime(clip.start)} - {formatTime(clip.end)}
          </div>

          {/* Duration */}
          <div className="absolute bottom-3 right-3 text-xs font-mono text-white/50 bg-black/40 backdrop-blur-sm px-2 py-1 rounded">
            {(clip.end - clip.start).toFixed(1)}s
          </div>
        </div>

        {/* Content */}
        <div className="p-5 space-y-3">
          <h4 className="text-lg font-semibold leading-snug line-clamp-2 group-hover:text-violet-300 transition-colors">
            {clip.title}
          </h4>
          <p className="text-sm text-muted-foreground/80 leading-relaxed line-clamp-2">
            {clip.justification}
          </p>

          {/* Expand diagnostics */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300 transition-colors"
            aria-expanded={expanded}
          >
            {expanded ? (
              <ChevronUp className="w-3 h-3" />
            ) : (
              <ChevronDown className="w-3 h-3" />
            )}
            Diagnostik Viralitas
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="overflow-hidden"
              >
                <div className="space-y-2.5 pt-1.5 pb-1">
                  <DiagnosticBar
                    label="Hook Strength"
                    value={clip.diagnostics.hook}
                    color="bg-violet-500"
                  />
                  <DiagnosticBar
                    label="Pacing"
                    value={clip.diagnostics.pacing}
                    color="bg-cyan-500"
                  />
                  <DiagnosticBar
                    label="Relevansi"
                    value={clip.diagnostics.relevance}
                    color="bg-emerald-500"
                  />
                  <div className="pt-1.5 border-t border-border/30">
                    <p className="text-[11px] text-emerald-400/80 italic leading-relaxed">
                      {clip.diagnostics.takeaway}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              size="sm"
              variant="outline"
              onClick={onEdit}
              className="flex-1 h-10 text-sm opus-btn-primary border-0"
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              Sesuaikan & Ekspor
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onExport}
              className="h-10 w-10 p-0 hover:bg-cyan-500/10 hover:text-cyan-400"
              aria-label="Ekspor klip"
            >
              <Download className="w-5 h-5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onDelete}
              className="h-10 w-10 p-0 hover:bg-red-500/10 hover:text-red-400"
              aria-label="Hapus klip"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>

          {/* Virality Score Progress Bar */}
          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-muted-foreground/70 font-medium">Virality Score</span>
              <span className="text-[11px] font-mono font-bold text-violet-400">{clip.score}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-secondary/40 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${clip.score}%` }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-500"
              />
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function DiagnosticBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground/70">{label}</span>
        <span className="text-[11px] font-mono text-muted-foreground/60">
          {value}%
        </span>
      </div>
      <div className="h-2 rounded-full bg-secondary/40 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </div>
  );
}
