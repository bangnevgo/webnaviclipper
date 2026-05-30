"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
  Video,
  Sparkles,
  Zap,
  Command,
  Sun,
  Moon,
  Undo2,
  Redo2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface HeaderProps {
  isAnalyzing: boolean;
  onScan: () => void;
  onCommandPalette: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export function Header({
  isAnalyzing,
  onScan,
  onCommandPalette,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: HeaderProps) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Wire Ctrl+Enter for scan and Ctrl+K for command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;

      if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        onScan();
      }
      if (e.ctrlKey && e.key === "k") {
        e.preventDefault();
        onCommandPalette();
      }
      if (e.ctrlKey && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        onUndo();
      }
      if (e.ctrlKey && e.key === "z" && e.shiftKey) {
        e.preventDefault();
        onRedo();
      }
      if (e.ctrlKey && e.key === "y") {
        e.preventDefault();
        onRedo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onScan, onCommandPalette, onUndo, onRedo]);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="relative flex items-center justify-between px-4 sm:px-6 py-2.5 border-b border-border/50 bg-card/80 backdrop-blur-xl z-50"
    >
      {/* Subtle gradient line at top */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-violet-600 via-fuchsia-500 to-transparent" />

      <div className="flex items-center gap-3">
        {/* Logo Icon */}
        <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 shadow-lg shadow-violet-500/20">
          <Video className="w-6 h-6 text-white" />
          {/* Glow ring */}
          <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 opacity-30 blur-md" />
        </div>

        {/* Title */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold tracking-tight leading-none gradient-text">
              AI Video Clipper
            </h1>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 leading-none">PRO</span>
          </div>
          <span className="text-[11px] text-muted-foreground/70 font-mono tracking-wider uppercase">
            AI-Powered Viral Clip Creator
          </span>
        </div>
      </div>

      {/* Center: Undo/Redo + Keyboard shortcut hints */}
      <div className="hidden md:flex items-center gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onUndo}
                disabled={!canUndo}
                className="h-9 w-9 hover:bg-violet-500/10 text-muted-foreground disabled:opacity-30"
                aria-label="Undo"
              >
                <Undo2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Undo <kbd className="ml-1 px-1 py-0.5 rounded bg-secondary text-[9px]">Ctrl+Z</kbd>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onRedo}
                disabled={!canRedo}
                className="h-9 w-9 hover:bg-violet-500/10 text-muted-foreground disabled:opacity-30"
                aria-label="Redo"
              >
                <Redo2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              Redo <kbd className="ml-1 px-1 py-0.5 rounded bg-secondary text-[9px]">Ctrl+Shift+Z</kbd>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className="w-px h-5 bg-border/50 mx-1" />

        <div className="flex items-center gap-3 text-[11px] text-muted-foreground/50 font-mono">
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-secondary/50 border border-border/50 text-[9px]">Ctrl</kbd>
            <span>+</span>
            <kbd className="px-1 py-0.5 rounded bg-secondary/50 border border-border/50 text-[9px]">Enter</kbd>
            <span className="ml-1">scan</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="px-1 py-0.5 rounded bg-secondary/50 border border-border/50 text-[9px]">Ctrl</kbd>
            <span>+</span>
            <kbd className="px-1 py-0.5 rounded bg-secondary/50 border border-border/50 text-[9px]">K</kbd>
            <span className="ml-1">perintah</span>
          </span>
        </div>
      </div>

      {/* Right: Theme Toggle + Agent Status */}
      <div className="flex items-center gap-2">
        {/* Theme Toggle - PROMINENT */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                className="h-9 w-9 rounded-full border-violet-500/30 hover:bg-violet-500/10 hover:border-violet-500/50 transition-all duration-300"
                aria-label={mounted ? (resolvedTheme === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap") : "Ganti tema"}
              >
                {mounted ? (
                  <motion.div
                    initial={false}
                    animate={{ rotate: resolvedTheme === "dark" ? 0 : 180, scale: 1 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    {resolvedTheme === "dark" ? (
                      <Moon className="w-4 h-4 text-violet-400" />
                    ) : (
                      <Sun className="w-4 h-4 text-amber-500" />
                    )}
                  </motion.div>
                ) : (
                  <div className="w-4 h-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {mounted ? (resolvedTheme === "dark" ? "Mode Terang" : "Mode Gelap") : "Ganti Tema"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Agent Status Badge */}
        <motion.div
          animate={{ scale: isAnalyzing ? [1, 1.03, 1] : 1 }}
          transition={{ repeat: isAnalyzing ? Infinity : 0, duration: 1.5 }}
          className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm ${
            isAnalyzing
              ? "border-violet-500/40 bg-violet-500/10"
              : "border-emerald-500/30 bg-emerald-500/5"
          }`}
        >
          <div
            className={`w-2 h-2 rounded-full pulse-dot ${
              isAnalyzing
                ? "bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]"
                : "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]"
            }`}
          />
          <span
            className={`text-sm font-medium ${
              isAnalyzing ? "text-violet-300" : "text-emerald-300"
            }`}
          >
            {isAnalyzing ? "Bekerja" : "Siaga"}
          </span>
          {isAnalyzing && (
            <Sparkles className="w-3 h-3 text-violet-400 animate-pulse" />
          )}
          {!isAnalyzing && (
            <Zap className="w-3 h-3 text-emerald-400/60" />
          )}
        </motion.div>
      </div>
    </motion.header>
  );
}
