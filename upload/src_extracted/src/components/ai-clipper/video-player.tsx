"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Volume1,
  Maximize2,
  Minimize2,
  PictureInPicture2,
  Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { formatTime } from "@/lib/ai-clipper/utils";

interface VideoPlayerProps {
  videoUrl: string;
  videoDuration: number;
  trimStart: number;
  trimEnd: number;
  currentTime: number;
  volume: number;
  playbackRate: number;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onVolumeChange: (volume: number) => void;
  onPlaybackRateChange: (rate: number) => void;
  onSeek: (time: number) => void;
}

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function VideoPlayer({
  videoUrl,
  videoDuration,
  trimStart,
  trimEnd,
  currentTime,
  volume,
  playbackRate,
  onTimeUpdate,
  onDurationChange,
  onVolumeChange,
  onPlaybackRateChange,
  onSeek,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCompact, setIsCompact] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);
  const seekBarRef = useRef<HTMLDivElement>(null);

  // Update video source when URL changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;
    video.src = videoUrl;
    video.load();
  }, [videoUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const time = video.currentTime;
      onTimeUpdate(time);

      if (time >= trimEnd) {
        video.pause();
        video.currentTime = trimStart;
        setIsPlaying(false);
      }
      if (time < trimStart && isPlaying) {
        video.currentTime = trimStart;
      }
    };

    const handleLoadedMetadata = () => {
      onDurationChange(video.duration);
    };

    const handleEnded = () => {
      setIsPlaying(false);
    };

    const handleLoadedData = () => {
      setIsPlaying(false);
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("loadedmetadata", handleLoadedMetadata);
    video.addEventListener("ended", handleEnded);
    video.addEventListener("loadeddata", handleLoadedData);

    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("loadedmetadata", handleLoadedMetadata);
      video.removeEventListener("ended", handleEnded);
      video.removeEventListener("loadeddata", handleLoadedData);
    };
  }, [trimStart, trimEnd, onTimeUpdate, onDurationChange, isPlaying]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !videoUrl) return;
    if (isPlaying) {
      video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  }, [isPlaying, videoUrl]);

  // Sync volume
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = volume === 0;
  }, [volume]);

  // Sync playback rate
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = playbackRate;
  }, [playbackRate]);

  const togglePlay = useCallback(() => {
    if (!videoRef.current || !videoUrl) return;
    if (!isPlaying) {
      if (videoRef.current.currentTime >= trimEnd || videoRef.current.currentTime < trimStart) {
        videoRef.current.currentTime = trimStart;
      }
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying, trimStart, trimEnd, videoUrl]);

  const toggleFullscreen = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      video.requestFullscreen().catch(() => {});
    }
  }, []);

  const togglePiP = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {
      // PiP not supported or denied
    }
  }, []);

  // Seek bar interaction
  const handleSeekBarClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!videoDuration || !seekBarRef.current) return;
      const rect = seekBarRef.current.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const newTime = pct * videoDuration;
      onSeek(newTime);
      if (videoRef.current) {
        videoRef.current.currentTime = newTime;
      }
    },
    [videoDuration, onSeek]
  );

  const handleSeekBarHover = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!videoDuration || !seekBarRef.current) return;
      const rect = seekBarRef.current.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      setHoverTime(pct * videoDuration);
      setHoverX(e.clientX - rect.left);
    },
    [videoDuration]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!videoUrl) return;

      switch (e.key) {
        case " ":
        case "k":
          e.preventDefault();
          setIsPlaying((prev) => !prev);
          break;
        case "ArrowLeft":
          e.preventDefault();
          if (videoRef.current) {
            const newTime = Math.max(trimStart, videoRef.current.currentTime - 5);
            videoRef.current.currentTime = newTime;
            onSeek(newTime);
          }
          break;
        case "ArrowRight":
          e.preventDefault();
          if (videoRef.current) {
            const newTime = Math.min(trimEnd, videoRef.current.currentTime + 5);
            videoRef.current.currentTime = newTime;
            onSeek(newTime);
          }
          break;
        case "j":
          e.preventDefault();
          if (videoRef.current) {
            const newTime = Math.max(trimStart, videoRef.current.currentTime - 10);
            videoRef.current.currentTime = newTime;
            onSeek(newTime);
          }
          break;
        case "l":
          e.preventDefault();
          if (videoRef.current) {
            const newTime = Math.min(trimEnd, videoRef.current.currentTime + 10);
            videoRef.current.currentTime = newTime;
            onSeek(newTime);
          }
          break;
        case "m":
          e.preventDefault();
          onVolumeChange(volume > 0 ? 0 : 1);
          break;
        case "f":
          e.preventDefault();
          toggleFullscreen();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [videoUrl, trimStart, trimEnd, volume, onVolumeChange, onSeek, toggleFullscreen]);

  const trimDuration = trimEnd - trimStart;
  const progressInTrim = trimDuration > 0 ? ((currentTime - trimStart) / trimDuration) * 100 : 0;
  const seekProgress = videoDuration > 0 ? (currentTime / videoDuration) * 100 : 0;

  // Volume icon logic
  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Workspace Player
          </h2>
        </div>
        <div className="flex items-center gap-1">
          {videoUrl && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsCompact(!isCompact)}
              className="h-8 w-8 hover:bg-violet-500/10 text-muted-foreground"
              aria-label={isCompact ? "Perbesar video" : "Perkecil video"}
            >
              {isCompact ? (
                <Maximize2 className="w-4 h-4" />
              ) : (
                <Minimize2 className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Video Element with gradient border */}
      <div className="relative rounded-xl p-[3px] bg-gradient-to-r from-violet-500/60 via-fuchsia-500/40 to-cyan-500/60 shadow-lg shadow-violet-500/10">
        <div className="relative rounded-[10px] overflow-hidden bg-black/80 aspect-video">
          {videoUrl ? (
            <video
              ref={videoRef}
              className="w-full h-full object-contain"
              playsInline
            />
          ) : (
            <div className="flex items-center justify-center h-full min-h-[280px] text-muted-foreground dot-pattern relative">
              <div className="text-center space-y-4 relative z-10">
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 flex items-center justify-center border border-violet-500/30 shadow-[0_0_30px_rgba(139,92,246,0.2)] float-animation">
                  <Play className="w-10 h-10 text-violet-400/60 ml-1" />
                </div>
                <p className="text-lg text-muted-foreground/60 typing-cursor inline-block">
                  Drop a link or upload a video
                </p>
                <p className="text-2xl font-black animated-gradient-text">
                  GET STARTED
                </p>
                <p className="text-xs text-muted-foreground/40">
                  Seret file, impor cloud, atau pilih sampel
                </p>
              </div>
            </div>
          )}

          {/* Playback progress bar overlay */}
          {videoUrl && (
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 transition-all duration-100"
                style={{ width: `${Math.max(0, Math.min(100, progressInTrim))}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Seek Bar - THICKER and more prominent */}
      {videoUrl && videoDuration > 0 && (
        <div
          ref={seekBarRef}
          className="relative h-5 flex items-center cursor-pointer group"
          onClick={handleSeekBarClick}
          onMouseMove={handleSeekBarHover}
          onMouseLeave={() => setHoverTime(null)}
          role="slider"
          aria-label="Seek bar"
          aria-valuemin={0}
          aria-valuemax={videoDuration}
          aria-valuenow={currentTime}
          tabIndex={0}
        >
          {/* Track */}
          <div className="absolute left-0 right-0 h-2 rounded-full bg-white/10 group-hover:h-2.5 transition-all">
            {/* Played */}
            <div
              className="h-full rounded-full bg-violet-500/50 transition-[width] duration-100"
              style={{ width: `${seekProgress}%` }}
            />
            {/* Trim range highlight */}
            <div
              className="absolute top-0 h-full rounded-full bg-gradient-to-r from-violet-500/25 to-cyan-500/25"
              style={{
                left: `${(trimStart / videoDuration) * 100}%`,
                width: `${((trimEnd - trimStart) / videoDuration) * 100}%`,
              }}
            />
          </div>

          {/* Scrubber head - BIGGER */}
          <div
            className="absolute w-4 h-4 rounded-full bg-violet-500 shadow-lg shadow-violet-500/50 border-2 border-white transition-transform group-hover:scale-125 z-10"
            style={{ left: `calc(${seekProgress}% - 8px)` }}
          />

          {/* Hover time tooltip */}
          {hoverTime !== null && (
            <div
              className="absolute -top-8 px-2.5 py-1 rounded-md bg-black/90 text-[11px] font-mono text-white pointer-events-none shadow-lg z-20"
              style={{ left: `${Math.max(0, hoverX - 25)}px` }}
            >
              {formatTime(hoverTime)}
            </div>
          )}
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Play/Pause */}
        <Button
          variant="ghost"
          size="icon"
          onClick={togglePlay}
          disabled={!videoUrl}
          className="h-12 w-12 hover:bg-violet-500/10 text-foreground shrink-0 hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]"
          aria-label={isPlaying ? "Jeda" : "Putar"}
        >
          {isPlaying ? (
            <Pause className="w-6 h-6" />
          ) : (
            <Play className="w-6 h-6" />
          )}
        </Button>

        {/* Volume */}
        <div className="flex items-center gap-1.5 group/vol">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onVolumeChange(volume > 0 ? 0 : 1)}
            className="h-10 w-10 hover:bg-violet-500/10 text-foreground shrink-0"
            aria-label={volume > 0 ? "Bisukan" : "Nyalakan suara"}
          >
            <VolumeIcon className="w-5 h-5" />
          </Button>
          <div className="w-0 overflow-hidden group-hover/vol:w-24 transition-all duration-200">
            <Slider
              value={[volume * 100]}
              min={0}
              max={100}
              step={1}
              onValueChange={([v]) => onVolumeChange(v / 100)}
              className="w-24"
              aria-label="Volume"
            />
          </div>
        </div>

        {/* Time display */}
        <div className="flex items-center gap-1 text-base font-mono text-muted-foreground">
          <span>{formatTime(currentTime)}</span>
          <span className="text-muted-foreground/30">/</span>
          <span>{formatTime(videoDuration || 0)}</span>
        </div>

        {/* Trim badge */}
        {videoUrl && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-violet-500/10 border border-violet-500/20">
            <span className="text-[11px] font-mono text-violet-400">
              {formatTime(trimStart)}-{formatTime(trimEnd)}
            </span>
            <span className="text-[11px] font-mono text-cyan-400">
              ({formatTime(trimDuration)})
            </span>
          </div>
        )}

        {/* Speed control */}
        {videoUrl && (
          <div className="relative ml-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSpeedMenu(!showSpeedMenu)}
              className="h-8 px-2 text-xs font-mono text-muted-foreground hover:text-foreground hover:bg-violet-500/10"
              aria-label="Kecepatan pemutaran"
              aria-expanded={showSpeedMenu}
            >
              <Gauge className="w-3.5 h-3.5 mr-1" />
              {playbackRate}x
            </Button>
            {showSpeedMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowSpeedMenu(false)} />
                <div className="absolute bottom-full mb-1 left-0 z-50 bg-card border border-border/50 rounded-lg shadow-xl py-1 min-w-[100px]">
                  {PLAYBACK_RATES.map((rate) => (
                    <button
                      key={rate}
                      onClick={() => {
                        onPlaybackRateChange(rate);
                        setShowSpeedMenu(false);
                      }}
                      className={`w-full px-3 py-1.5 text-xs font-mono text-left hover:bg-violet-500/10 transition-colors ${
                        playbackRate === rate ? "text-violet-400 bg-violet-500/5" : "text-muted-foreground"
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* PiP */}
        {videoUrl && (
          <Button
            variant="ghost"
            size="icon"
            onClick={togglePiP}
            className="h-10 w-10 hover:bg-violet-500/10 text-foreground shrink-0"
            aria-label="Picture in Picture"
            title="Picture-in-Picture"
          >
            <PictureInPicture2 className="w-4 h-4" />
          </Button>
        )}

        {/* Fullscreen */}
        {videoUrl && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleFullscreen}
            className="h-10 w-10 hover:bg-violet-500/10 text-foreground shrink-0"
            aria-label="Layar penuh"
          >
            <Maximize2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Keyboard shortcuts hint - more prominent */}
      {videoUrl && (
        <div className="flex items-center gap-4 text-[11px] text-muted-foreground/50 font-mono flex-wrap bg-secondary/20 rounded-lg px-3 py-2">
          <span className="font-semibold text-muted-foreground/70 mr-1">Pintasan:</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-secondary/60 border border-border/50 font-semibold">Space</kbd> Play/Pause</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-secondary/60 border border-border/50 font-semibold">←→</kbd> Seek ±5s</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-secondary/60 border border-border/50 font-semibold">J/L</kbd> Seek ±10s</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-secondary/60 border border-border/50 font-semibold">M</kbd> Mute</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-secondary/60 border border-border/50 font-semibold">F</kbd> Fullscreen</span>
        </div>
      )}
    </motion.div>
  );
}
