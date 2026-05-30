"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  MonitorSmartphone,
  Type,
  Smile,
  Crop,
  Subtitles,
  Plus,
  Trash2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { ClipperState, ReframingMode, SubtitleStyle } from "@/lib/ai-clipper/use-clipper-state";
import type { ClipData, SubtitleItem } from "@/lib/ai-clipper/data";
import { EMOJI_MAP } from "@/lib/ai-clipper/data";
import { formatTime } from "@/lib/ai-clipper/utils";
import { Play, Pause } from "lucide-react";

interface EditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: ClipperState;
  clip: ClipData | null;
  clipIndex: number | null;
  videoUrl: string;
  onReframingModeChange: (mode: ReframingMode) => void;
  onSubtitleStyleChange: (style: SubtitleStyle) => void;
  onCropXChange: (pct: number) => void;
  onWatermarkChange: (text: string) => void;
  onAutoEmojiChange: (enabled: boolean) => void;
  onUpdateSubtitles: (clipIndex: number, subtitles: SubtitleItem[]) => void;
  onExport: () => void;
}

const REFRAMING_MODES: { value: ReframingMode; label: string; desc: string }[] = [
  { value: "manual", label: "Manual Slider", desc: "Geser crop secara manual" },
  { value: "auto", label: "AI Face Tracker", desc: "Otomatis ikuti wajah" },
  { value: "split", label: "Split Duo", desc: "Bagi layar jadi dua" },
];

const SUBTITLE_STYLES: { value: SubtitleStyle; label: string; color: string }[] = [
  { value: "tiktok", label: "TikTok Bold", color: "bg-white text-black font-black" },
  { value: "beast", label: "Beast Red", color: "bg-red-600 text-white font-extrabold" },
  { value: "clean", label: "Clean Modern", color: "bg-black/70 text-white font-medium" },
];

export function EditorDialog({
  open,
  onOpenChange,
  state,
  clip,
  clipIndex,
  videoUrl,
  onReframingModeChange,
  onSubtitleStyleChange,
  onCropXChange,
  onWatermarkChange,
  onAutoEmojiChange,
  onUpdateSubtitles,
  onExport,
}: EditorDialogProps) {
  const [localSubtitles, setLocalSubtitles] = useState<SubtitleItem[]>([]);
  const [clipKey, setClipKey] = useState<string>("");

  // Sync subtitles when clip changes
  useEffect(() => {
    if (clip && clip.title !== clipKey) {
      setClipKey(clip.title);
      setLocalSubtitles([...clip.subtitles]);
    }
  }, [clip, clipKey]);

  // Save subtitles to parent state whenever they change
  useEffect(() => {
    if (clipIndex !== null && clipKey && localSubtitles.length > 0) {
      onUpdateSubtitles(clipIndex, localSubtitles);
    }
  }, [localSubtitles, clipIndex, clipKey, onUpdateSubtitles]);

  const handleSubtitleEdit = (index: number, text: string) => {
    setLocalSubtitles((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], text };
      return updated;
    });
  };

  const handleAddSubtitle = () => {
    const lastEnd = localSubtitles.length > 0 ? localSubtitles[localSubtitles.length - 1].end : 0;
    setLocalSubtitles((prev) => [
      ...prev,
      { text: "Subtitle baru...", start: lastEnd, end: lastEnd + 3 },
    ]);
  };

  const handleDeleteSubtitle = (index: number) => {
    setLocalSubtitles((prev) => prev.filter((_, i) => i !== index));
  };

  // Memoize emoji processing
  const addEmojis = useMemo(() => {
    return (text: string): string => {
      if (!state.autoEmojiEnabled) return text;
      let result = text;
      for (const [keyword, emoji] of Object.entries(EMOJI_MAP)) {
        const regex = new RegExp(`\\b${keyword}\\b`, "gi");
        result = result.replace(regex, `$& ${emoji}`);
      }
      return result;
    };
  }, [state.autoEmojiEnabled]);

  if (!clip) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] bg-card border-border/50">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MonitorSmartphone className="w-5 h-5 text-violet-400" />
            Editor Klip: {clip.title}
          </DialogTitle>
          <DialogDescription>
            Sesuaikan reframing, subtitle, dan gaya visual klip Anda
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col lg:flex-row gap-4 min-h-0">
          {/* Phone Mockup with Video Preview */}
          <div className="flex-shrink-0 flex items-start justify-center">
            <div className="relative w-[180px] h-[320px] rounded-[24px] border-2 border-border/60 bg-black overflow-hidden shadow-xl">
              {/* Phone notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-16 h-5 bg-card rounded-b-lg z-20" />

              {/* Video preview inside phone */}
              {videoUrl && clip && (
                <PhoneVideoPreview
                  videoUrl={videoUrl}
                  clipStart={clip.start}
                  clipEnd={clip.end}
                />
              )}

              {/* Overlay: preview content on top of video */}
              <div className="absolute inset-0 flex flex-col items-center justify-end p-3 z-10 pointer-events-none">
                {/* Subtitle preview */}
                <div
                  className={`px-2 py-1 rounded text-[9px] text-center max-w-full ${
                    SUBTITLE_STYLES.find((s) => s.value === state.subtitleStyle)
                      ?.color || "bg-white text-black"
                  }`}
                >
                  {localSubtitles[0]
                    ? addEmojis(localSubtitles[0].text)
                    : "Subtitle preview..."}
                </div>

                {/* Watermark */}
                {state.brandWatermark && (
                  <span className="text-[8px] text-white/50 mt-1 drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                    {state.brandWatermark}
                  </span>
                )}
              </div>

              {/* Crop overlay indicator */}
              <div
                className="absolute top-0 bottom-0 w-1/2 border-r-2 border-dashed border-violet-400/40 z-10 pointer-events-none"
                style={{ left: `${state.cropXPercent - 25}%` }}
              />

              {/* Gradient overlay at bottom for subtitle readability */}
              <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/60 to-transparent z-[5] pointer-events-none" />
            </div>
          </div>

          {/* Controls */}
          <ScrollArea className="flex-1 min-h-0 max-h-[400px]">
            <div className="space-y-4 pr-2">
              {/* Reframing Mode */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Mode Reframing
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {REFRAMING_MODES.map((mode) => (
                    <button
                      key={mode.value}
                      onClick={() => onReframingModeChange(mode.value)}
                      role="radio"
                      aria-checked={state.reframingMode === mode.value}
                      className={`p-2 rounded-lg border text-center transition-all ${
                        state.reframingMode === mode.value
                          ? "border-violet-500/60 bg-violet-500/10"
                          : "border-border bg-secondary/30 hover:border-violet-500/30"
                      }`}
                    >
                      <span className="text-[10px] font-medium block">
                        {mode.label}
                      </span>
                      <span className="text-[8px] text-muted-foreground block mt-0.5">
                        {mode.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <Separator className="bg-border/30" />

              {/* Watermark */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Type className="w-3 h-3" />
                  Watermark
                </Label>
                <Input
                  value={state.brandWatermark}
                  onChange={(e) => onWatermarkChange(e.target.value)}
                  placeholder="@channel_anda"
                  className="h-8 text-xs bg-secondary/50 border-border"
                />
              </div>

              <Separator className="bg-border/30" />

              {/* Caption Style */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Subtitles className="w-3 h-3" />
                  Gaya Subtitle
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {SUBTITLE_STYLES.map((style) => (
                    <button
                      key={style.value}
                      onClick={() => onSubtitleStyleChange(style.value)}
                      role="radio"
                      aria-checked={state.subtitleStyle === style.value}
                      className={`rounded-lg border p-2 text-center transition-all ${
                        state.subtitleStyle === style.value
                          ? "border-violet-500/60 bg-violet-500/10"
                          : "border-border bg-secondary/30 hover:border-violet-500/30"
                      }`}
                    >
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[8px] ${style.color}`}
                      >
                        Aa
                      </span>
                      <span className="text-[10px] font-medium block mt-1">
                        {style.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <Separator className="bg-border/30" />

              {/* Auto Emoji */}
              <div className="flex items-center gap-2">
                <Checkbox
                  id="auto-emoji"
                  checked={state.autoEmojiEnabled}
                  onCheckedChange={(checked) =>
                    onAutoEmojiChange(checked === true)
                  }
                />
                <Label
                  htmlFor="auto-emoji"
                  className="text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Smile className="w-3 h-3" />
                  Auto-Emoji (sisipkan emoji otomatis)
                </Label>
              </div>

              <Separator className="bg-border/30" />

              {/* Crop Slider */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Crop className="w-3 h-3" />
                  Posisi Crop Horizontal
                </Label>
                <Slider
                  value={[state.cropXPercent]}
                  min={0}
                  max={100}
                  step={1}
                  onValueChange={([v]) => onCropXChange(v)}
                  className="py-2"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                  <span>Kiri</span>
                  <span>{state.cropXPercent}%</span>
                  <span>Kanan</span>
                </div>
              </div>

              <Separator className="bg-border/30" />

              {/* Subtitle List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Daftar Subtitle ({localSubtitles.length})
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleAddSubtitle}
                    className="h-6 text-[10px] text-violet-400 hover:text-violet-300 hover:bg-violet-500/10 px-2"
                    aria-label="Tambah subtitle"
                  >
                    <Plus className="w-3 h-3 mr-0.5" />
                    Tambah
                  </Button>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                  {localSubtitles.map((sub, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 p-1.5 rounded bg-secondary/30 border border-border/30 group/sub"
                    >
                      <span className="text-[9px] font-mono text-muted-foreground shrink-0 w-14">
                        {formatTime(sub.start)}
                      </span>
                      <Input
                        value={sub.text}
                        onChange={(e) => handleSubtitleEdit(i, e.target.value)}
                        className="h-6 text-xs bg-transparent border-0 p-0 focus-visible:ring-0"
                        aria-label={`Subtitle ${i + 1}`}
                      />
                      <button
                        onClick={() => handleDeleteSubtitle(i)}
                        className="shrink-0 opacity-0 group-hover/sub:opacity-100 transition-opacity text-muted-foreground hover:text-red-400"
                        aria-label={`Hapus subtitle ${i + 1}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            className="border-border"
          >
            Batal
          </Button>
          <Button
            size="sm"
            onClick={onExport}
            className="bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white"
          >
            Ekspor Video Pendek
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Mini video player inside the phone mockup.
 * Loops the clip segment, muted, with play/pause toggle.
 */
function PhoneVideoPreview({
  videoUrl,
  clipStart,
  clipEnd,
}: {
  videoUrl: string;
  clipStart: number;
  clipEnd: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const isPlayingRef = useRef(false);

  const setPlaying = useCallback((val: boolean) => {
    isPlayingRef.current = val;
    setIsPlaying(val);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = clipStart;
  }, [clipStart]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTimeUpdate = () => {
      if (video.currentTime >= clipEnd) {
        video.currentTime = clipStart;
        if (isPlayingRef.current) video.play().catch(() => {});
      }
    };

    video.addEventListener("timeupdate", onTimeUpdate);
    return () => video.removeEventListener("timeupdate", onTimeUpdate);
  }, [clipStart, clipEnd]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const startPlayback = () => {
      video.currentTime = clipStart;
      video.play().then(() => setPlaying(true)).catch(() => {});
    };

    const timer = setTimeout(startPlayback, 300);
    return () => clearTimeout(timer);
  }, [clipStart, setPlaying]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlayingRef.current) {
      video.pause();
      setPlaying(false);
    } else {
      video.play().then(() => setPlaying(true)).catch(() => {});
    }
  }, [setPlaying]);

  return (
    <div className="absolute inset-0 cursor-pointer" onClick={togglePlay}>
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full object-cover"
        muted
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
      />
      {/* Play/Pause overlay */}
      <div className={`absolute inset-0 flex items-center justify-center bg-black/20 transition-opacity ${isPlaying ? "opacity-0 hover:opacity-100" : "opacity-100"}`}>
        <div className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center border border-white/20">
          {isPlaying ? (
            <Pause className="w-4 h-4 text-white" />
          ) : (
            <Play className="w-4 h-4 text-white ml-0.5" />
          )}
        </div>
      </div>
    </div>
  );
}
