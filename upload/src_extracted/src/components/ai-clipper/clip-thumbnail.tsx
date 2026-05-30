"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

interface ClipThumbnailProps {
  videoUrl: string;
  clipStart: number;
  clipEnd: number;
  thumbnailUrl?: string;
  className?: string;
}

/**
 * Video thumbnail that shows a static poster frame on mount,
 * then plays a muted mini-preview on hover (clip segment only).
 */
export function ClipThumbnail({
  videoUrl,
  clipStart,
  clipEnd,
  className = "",
}: ClipThumbnailProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [hasPreviewed, setHasPreviewed] = useState(false);
  const isPlayingRef = useRef(false);
  const hasPreviewedRef = useRef(false);

  const setIsPlayingWrapped = useCallback((val: boolean) => {
    isPlayingRef.current = val;
    setIsPlaying(val);
  }, []);

  const handleMouseEnter = useCallback(() => {
    setIsHovering(true);
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = clipStart;
    if (!hasPreviewedRef.current) {
      hasPreviewedRef.current = true;
      setHasPreviewed(true);
    }
  }, [clipStart]);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    setIsPlayingWrapped(false);
    const video = videoRef.current;
    if (video) video.pause();
  }, [setIsPlayingWrapped]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlayingRef.current) {
      video.pause();
      setIsPlayingWrapped(false);
    } else {
      video.play().catch(() => setIsPlayingWrapped(false));
      setIsPlayingWrapped(true);
    }
  }, [setIsPlayingWrapped]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (videoRef.current) videoRef.current.muted = next;
      return next;
    });
  }, []);

  // Play/pause logic: loop within clip bounds
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isHovering) return;

    const onTimeUpdate = () => {
      if (video.currentTime >= clipEnd) {
        video.currentTime = clipStart;
        if (isPlayingRef.current) video.play().catch(() => {});
      }
    };

    const onEnded = () => {
      setIsPlayingWrapped(false);
    };

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
    };
  }, [isHovering, clipStart, clipEnd, setIsPlayingWrapped]);

  // Auto-play on hover after a short delay
  useEffect(() => {
    if (!isHovering) return;
    const video = videoRef.current;
    if (!video) return;

    const timer = setTimeout(() => {
      video.currentTime = clipStart;
      video.play().then(() => setIsPlayingWrapped(true)).catch(() => {});
    }, 250);

    return () => clearTimeout(timer);
  }, [isHovering, clipStart, setIsPlayingWrapped]);

  return (
    <div
      className={`relative group z-30 ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Video element — always mounted but hidden until first hover */}
      <video
        ref={videoRef}
        src={videoUrl}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          hasPreviewed ? "opacity-100" : "opacity-0"
        }`}
        muted={isMuted}
        playsInline
        preload="metadata"
        crossOrigin="anonymous"
      />

      {/* Fallback gradient (shown before first hover / if video fails) */}
      <div
        className={`absolute inset-0 bg-gradient-to-br from-violet-600/40 via-fuchsia-600/30 to-cyan-600/40 flex items-center justify-center transition-opacity duration-300 ${
          hasPreviewed ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <div className="w-14 h-14 rounded-full bg-card/30 backdrop-blur-sm border border-white/20 flex items-center justify-center group-hover:scale-110 group-hover:bg-violet-500/30 transition-all duration-200 shadow-[0_0_20px_rgba(139,92,246,0.3)]">
          <Play className="w-6 h-6 text-white ml-0.5" />
        </div>
      </div>

      {/* Hover overlay controls */}
      {hasPreviewed && isHovering && (
        <div className="absolute inset-0 bg-black/20 flex items-end justify-between p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {/* Play/Pause toggle */}
          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-violet-500/40 transition-colors"
            aria-label={isPlaying ? "Jeda" : "Putar"}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5 text-white" />
            ) : (
              <Play className="w-3.5 h-3.5 text-white ml-0.5" />
            )}
          </button>

          {/* Mute toggle */}
          <button
            onClick={toggleMute}
            className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center hover:bg-violet-500/40 transition-colors"
            aria-label={isMuted ? "Nyalakan suara" : "Bisukan"}
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-white/70" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-white" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
