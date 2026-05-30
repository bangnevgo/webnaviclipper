"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { motion } from "framer-motion";
import { ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTimePrecise } from "@/lib/ai-clipper/utils";

interface TimelineProps {
  duration: number;
  trimStart: number;
  trimEnd: number;
  currentTime: number;
  spikes: number[];
  zoom: number;
  onTrimChange: (start: number, end: number) => void;
  onSeek: (time: number) => void;
  onZoomChange: (zoom: number) => void;
}

export function Timeline({
  duration,
  trimStart,
  trimEnd,
  currentTime,
  spikes,
  zoom,
  onTrimChange,
  onSeek,
  onZoomChange,
}: TimelineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<"left" | "right" | null>(null);

  const safeDuration = Math.max(duration, 1);

  // Draw waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    // Draw waveform bars - adjust bar width based on zoom
    const barWidth = Math.max(2, 3 * zoom);
    const barGap = zoom > 1.5 ? 0.5 : 1;
    const barCount = Math.floor(w / (barWidth + barGap));

    const seedRandom = (seed: number) => {
      let s = seed;
      return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
    };
    const rand = seedRandom(42);

    for (let i = 0; i < barCount; i++) {
      const x = i * (barWidth + barGap);
      const position = i / barCount;

      let spikeMultiplier = 1;
      for (const spike of spikes) {
        const dist = Math.abs(position - spike);
        if (dist < 0.05) {
          spikeMultiplier = Math.max(spikeMultiplier, 2.5 - dist * 30);
        }
      }

      const baseHeight = rand() * 0.4 + 0.1;
      const barHeight = baseHeight * spikeMultiplier * h;

      const inRange = position >= trimStart / safeDuration && position <= trimEnd / safeDuration;

      if (inRange) {
        const gradient = ctx.createLinearGradient(x, h, x, h - barHeight);
        gradient.addColorStop(0, "rgba(139, 92, 246, 0.6)");
        gradient.addColorStop(1, "rgba(6, 182, 212, 0.4)");
        ctx.fillStyle = gradient;
      } else {
        ctx.fillStyle = "rgba(100, 100, 120, 0.2)";
      }

      ctx.fillRect(x, h - barHeight, barWidth - 0.5, barHeight);
    }

    // Draw playback needle
    const needleX = (currentTime / safeDuration) * w;
    ctx.strokeStyle = "rgba(139, 92, 246, 0.8)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(needleX, 0);
    ctx.lineTo(needleX, h);
    ctx.stroke();

    // Needle glow
    ctx.strokeStyle = "rgba(139, 92, 246, 0.2)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(needleX, 0);
    ctx.lineTo(needleX, h);
    ctx.stroke();
  }, [trimStart, trimEnd, currentTime, safeDuration, spikes, zoom]);

  // Click to seek
  const handleTrackClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (dragging) return;
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      onSeek(pct * safeDuration);
    },
    [safeDuration, onSeek, dragging]
  );

  // Touch support for trim brackets
  const getPositionFromTouch = useCallback(
    (e: React.TouchEvent | TouchEvent) => {
      const container = containerRef.current;
      if (!container) return 0;
      const rect = container.getBoundingClientRect();
      const touch = "touches" in e ? e.touches[0] : e;
      const pct = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
      return pct * safeDuration;
    },
    [safeDuration]
  );

  const getPositionFromMouse = useCallback(
    (e: React.MouseEvent | MouseEvent) => {
      const container = containerRef.current;
      if (!container) return 0;
      const rect = container.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      return pct * safeDuration;
    },
    [safeDuration]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, side: "left" | "right") => {
      e.preventDefault();
      e.stopPropagation();
      setDragging(side);
    },
    []
  );

  const handleTouchStart = useCallback(
    (e: React.TouchEvent, side: "left" | "right") => {
      e.stopPropagation();
      setDragging(side);
    },
    []
  );

  // Handle drag with both mouse and touch
  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const time = pct * safeDuration;

      if (dragging === "left") {
        onTrimChange(Math.min(time, trimEnd - 0.5), trimEnd);
      } else {
        onTrimChange(trimStart, Math.max(time, trimStart + 0.5));
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const touch = e.touches[0];
      const pct = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
      const time = pct * safeDuration;

      if (dragging === "left") {
        onTrimChange(Math.min(time, trimEnd - 0.5), trimEnd);
      } else {
        onTrimChange(trimStart, Math.max(time, trimStart + 0.5));
      }
    };

    const handleEnd = () => {
      setDragging(null);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleEnd);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [dragging, trimStart, trimEnd, safeDuration, onTrimChange]);

  const leftPct = (trimStart / safeDuration) * 100;
  const rightPct = (trimEnd / safeDuration) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="space-y-2"
    >
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-mono text-muted-foreground">
          {formatTimePrecise(trimStart)}
        </span>
        <span className="text-xs font-mono text-violet-400">
          Potongan: {formatTimePrecise(trimEnd - trimStart)}
        </span>
        <span className="text-xs font-mono text-muted-foreground">
          {formatTimePrecise(trimEnd)}
        </span>
      </div>

      {/* Timeline track */}
      <div
        ref={containerRef}
        className="relative h-[60px] rounded-lg overflow-hidden bg-black/30 border border-border/30 cursor-crosshair touch-none"
        onClick={handleTrackClick}
        role="slider"
        aria-label="Timeline"
        tabIndex={0}
      >
        {/* Dimmed areas outside trim */}
        <div
          className="absolute top-0 left-0 h-full bg-black/50 z-10 pointer-events-none"
          style={{ width: `${leftPct}%` }}
        />
        <div
          className="absolute top-0 right-0 h-full bg-black/50 z-10 pointer-events-none"
          style={{ width: `${100 - rightPct}%` }}
        />

        {/* Waveform canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full"
        />

        {/* Left bracket */}
        <div
          className="absolute top-0 h-full z-20 flex items-center"
          style={{ left: `${leftPct}%` }}
          onMouseDown={(e) => handleMouseDown(e, "left")}
          onTouchStart={(e) => handleTouchStart(e, "left")}
        >
          <div className="w-4 h-full bg-violet-500/80 rounded-l cursor-ew-resize hover:bg-violet-400 transition-colors flex items-center justify-center">
            <div className="w-0.5 h-6 bg-white/60 rounded-full" />
          </div>
        </div>

        {/* Right bracket */}
        <div
          className="absolute top-0 h-full z-20 flex items-center"
          style={{ left: `calc(${rightPct}% - 16px)` }}
          onMouseDown={(e) => handleMouseDown(e, "right")}
          onTouchStart={(e) => handleTouchStart(e, "right")}
        >
          <div className="w-4 h-full bg-cyan-500/80 rounded-r cursor-ew-resize hover:bg-cyan-400 transition-colors flex items-center justify-center">
            <div className="w-0.5 h-6 bg-white/60 rounded-full" />
          </div>
        </div>

        {/* Spike indicators */}
        {spikes.map((spike, i) => (
          <div
            key={i}
            className="absolute top-1.5 z-15 pointer-events-none"
            style={{ left: `${spike * 100}%` }}
          >
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80 shadow-[0_0_6px_rgba(251,191,36,0.5)]" />
          </div>
        ))}
      </div>

      {/* Bottom row: time ticks + zoom */}
      <div className="flex items-center justify-between">
        <div className="flex justify-between flex-1 px-1">
          <span className="text-[11px] font-mono text-muted-foreground/50">0s</span>
          <span className="text-[11px] font-mono text-muted-foreground/50">{Math.floor(safeDuration / 2)}s</span>
          <span className="text-[11px] font-mono text-muted-foreground/50">{Math.floor(safeDuration)}s</span>
        </div>
        <div className="flex items-center gap-1 ml-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onZoomChange(Math.max(0.5, zoom - 0.25))}
            className="h-6 w-6 hover:bg-violet-500/10 text-muted-foreground"
            aria-label="Zoom out"
            disabled={zoom <= 0.5}
          >
            <ZoomOut className="w-3 h-3" />
          </Button>
          <span className="text-[10px] font-mono text-muted-foreground/60 w-8 text-center">
            {zoom.toFixed(1)}x
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onZoomChange(Math.min(4, zoom + 0.25))}
            className="h-6 w-6 hover:bg-violet-500/10 text-muted-foreground"
            aria-label="Zoom in"
            disabled={zoom >= 4}
          >
            <ZoomIn className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
