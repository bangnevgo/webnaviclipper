"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Sparkles,
  Play,
  Upload,
  Settings,
  Keyboard,
  FileVideo,
  Download,
  Trash2,
  Gauge,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface CommandItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  shortcut?: string;
  action: () => void;
  category: "action" | "navigation" | "setting";
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScan: () => void;
  onSelectAllClips: () => void;
  onClearVideo: () => void;
  onToggleSettings: () => void;
  onBulkExport: () => void;
  onDeleteSelected: () => void;
  hasVideo: boolean;
  hasClips: boolean;
  isAnalyzing: boolean;
}

export function CommandPalette({
  open,
  onOpenChange,
  onScan,
  onSelectAllClips,
  onClearVideo,
  onToggleSettings,
  onBulkExport,
  onDeleteSelected,
  hasVideo,
  hasClips,
  isAnalyzing,
}: CommandPaletteProps) {
  const [search, setSearch] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: CommandItem[] = [
    {
      id: "scan",
      label: "Pindai dengan Agen AI",
      description: "Jalankan analisis AI pada video saat ini",
      icon: <Sparkles className="w-4 h-4 text-violet-400" />,
      shortcut: "Ctrl+Enter",
      action: () => { onScan(); onOpenChange(false); },
      category: "action",
    },
    {
      id: "select-all",
      label: "Pilih Semua Klip",
      description: "Pilih semua klip yang terdeteksi",
      icon: <FileVideo className="w-4 h-4 text-cyan-400" />,
      action: () => { onSelectAllClips(); onOpenChange(false); },
      category: "action",
    },
    {
      id: "bulk-export",
      label: "Ekspor Klip Terpilih",
      description: "Ekspor semua klip yang dipilih",
      icon: <Download className="w-4 h-4 text-emerald-400" />,
      action: () => { onBulkExport(); onOpenChange(false); },
      category: "action",
    },
    {
      id: "delete-selected",
      label: "Hapus Klip Terpilih",
      description: "Hapus semua klip yang dipilih",
      icon: <Trash2 className="w-4 h-4 text-red-400" />,
      action: () => { onDeleteSelected(); onOpenChange(false); },
      category: "action",
    },
    {
      id: "clear-video",
      label: "Hapus Video",
      description: "Hapus video yang sedang dimuat",
      icon: <Upload className="w-4 h-4 text-amber-400" />,
      action: () => { onClearVideo(); onOpenChange(false); },
      category: "action",
    },
    {
      id: "shortcuts",
      label: "Pintasan Keyboard",
      description: "Lihat semua pintasan keyboard yang tersedia",
      icon: <Keyboard className="w-4 h-4 text-muted-foreground" />,
      action: () => onOpenChange(false),
      category: "navigation",
    },
    {
      id: "settings",
      label: "Pengaturan API",
      description: "Konfigurasi AssemblyAI dan OpenAI API keys",
      icon: <Settings className="w-4 h-4 text-muted-foreground" />,
      action: () => { onToggleSettings(); onOpenChange(false); },
      category: "setting",
    },
  ];

  const filtered = commands.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(search.toLowerCase()) ||
      cmd.description.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [search]);

  useEffect(() => {
    if (open) {
      setSearch("");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % filtered.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action();
        }
      }
    },
    [filtered, selectedIndex]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 bg-card border-border/50 overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <Input
            ref={inputRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ketik perintah atau cari..."
            className="border-0 bg-transparent p-0 h-auto text-sm focus-visible:ring-0 placeholder:text-muted-foreground/50"
          />
          <kbd className="px-1.5 py-0.5 rounded bg-secondary/50 border border-border/50 text-[9px] text-muted-foreground/50 shrink-0">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[300px] overflow-y-auto py-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-muted-foreground/50">
              Tidak ada perintah ditemukan
            </div>
          ) : (
            filtered.map((cmd, i) => (
              <button
                key={cmd.id}
                onClick={cmd.action}
                onMouseEnter={() => setSelectedIndex(i)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                  i === selectedIndex
                    ? "bg-violet-500/10 text-foreground"
                    : "text-muted-foreground hover:bg-secondary/50"
                }`}
              >
                <span className="shrink-0">{cmd.icon}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium block">{cmd.label}</span>
                  <span className="text-[11px] text-muted-foreground/60 block">
                    {cmd.description}
                  </span>
                </div>
                {cmd.shortcut && (
                  <kbd className="px-1.5 py-0.5 rounded bg-secondary/50 border border-border/50 text-[9px] text-muted-foreground/50 shrink-0">
                    {cmd.shortcut}
                  </kbd>
                )}
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-border/30 flex items-center gap-4 text-[10px] text-muted-foreground/40">
          <span>↑↓ navigasi</span>
          <span>↵ pilih</span>
          <span>esc tutup</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
