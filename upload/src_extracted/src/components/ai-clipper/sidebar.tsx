"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  Cloud,
  HardDrive,
  Link as LinkIcon,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Loader2,
  Radio,
  Sparkles,
  Brain,
  Target,
  Settings,
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import type { ClipperState, Strategy, SampleKey } from "@/lib/ai-clipper/use-clipper-state";
import type { LogLine } from "@/lib/ai-clipper/data";
import { SAMPLE_VIDEOS } from "@/lib/ai-clipper/data";
import { isValidUrl, formatFileSize } from "@/lib/ai-clipper/utils";

interface SidebarProps {
  state: ClipperState;
  onSetSample: (key: SampleKey) => void;
  onSetLocalFile: (url: string, name: string, size: number) => void;
  onSetCloudVideo: (provider: "gdrive" | "bunny", url: string) => void;
  onSetStrategy: (strategy: Strategy) => void;
  onStartAnalysis: () => void;
  onClearVideo: () => void;
  customPrompt: string;
  onCustomPromptChange: (v: string) => void;
  onSetAssemblyApiKey: (key: string) => void;
  onSetOpenaiApiKey: (key: string) => void;
}

const SAMPLE_PRESETS: { key: SampleKey; emoji: string; label: string }[] = [
  { key: "podcast", emoji: "🎙️", label: "Podcast" },
  { key: "cooking", emoji: "🍳", label: "Cooking" },
  { key: "tech", emoji: "💻", label: "Tech Review" },
];

const STRATEGY_OPTIONS: {
  value: Strategy;
  icon: React.ReactNode;
  title: string;
  desc: string;
}[] = [
  {
    value: "viral",
    icon: <Sparkles className="w-4 h-4 text-amber-400" />,
    title: "Viral Shorts Creator",
    desc: "Fokus retensi cepat, humor & punchline",
  },
  {
    value: "deep",
    icon: <Brain className="w-4 h-4 text-cyan-400" />,
    title: "Deep Insight Highlight",
    desc: "Kutipan bernilai tinggi, edukatif & filosofis",
  },
  {
    value: "custom",
    icon: <Target className="w-4 h-4 text-violet-400" />,
    title: "Custom Agent",
    desc: "Tulis instruksi spesifik Anda sendiri",
  },
];

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

export function Sidebar({
  state,
  onSetSample,
  onSetLocalFile,
  onSetCloudVideo,
  onSetStrategy,
  onStartAnalysis,
  onClearVideo,
  customPrompt,
  onCustomPromptChange,
  onSetAssemblyApiKey,
  onSetOpenaiApiKey,
}: SidebarProps) {
  const [cloudTab, setCloudTab] = useState<"gdrive" | "bunny">("gdrive");
  const [cloudUrl, setCloudUrl] = useState("");
  const [cloudError, setCloudError] = useState("");
  const [customOpen, setCustomOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showAssemblyKey, setShowAssemblyKey] = useState(false);
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal when new logs arrive
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [state.logs]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      alert(`File terlalu besar. Maksimal ${formatFileSize(MAX_FILE_SIZE)}.`);
      return;
    }
    const url = URL.createObjectURL(file);
    onSetLocalFile(url, file.name, file.size);
  };

  const handleCloudConnect = () => {
    setCloudError("");
    const trimmed = cloudUrl.trim();
    if (!trimmed) {
      setCloudError("URL tidak boleh kosong");
      return;
    }
    if (!isValidUrl(trimmed)) {
      setCloudError("Format URL tidak valid. Pastikan URL dimulai dengan http:// atau https://");
      return;
    }
    onSetCloudVideo(cloudTab, trimmed);
    setCloudUrl("");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      alert("Hanya file video yang didukung.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      alert(`File terlalu besar. Maksimal ${formatFileSize(MAX_FILE_SIZE)}.`);
      return;
    }
    const url = URL.createObjectURL(file);
    onSetLocalFile(url, file.name, file.size);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const hasAssemblyKey = state.assemblyApiKey.trim().length > 0;
  const hasOpenaiKey = state.openaiApiKey.trim().length > 0;

  return (
    <div className="flex flex-col h-full w-full">
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Upload Section */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Sumber Video
            </Label>
            {state.videoUrl ? (
              /* Video loaded indicator */
              <div className="glass-card rounded-xl p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
                  <span className="text-xs font-medium text-foreground truncate">
                    {state.videoFileName || "Video dimuat"}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onClearVideo}
                    className="h-6 w-6 ml-auto shrink-0 hover:bg-red-500/10 hover:text-red-400"
                    aria-label="Hapus video"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                  </Button>
                </div>
                {state.videoFileSize > 0 && (
                  <span className="text-[10px] text-muted-foreground">
                    {formatFileSize(state.videoFileSize)}
                  </span>
                )}
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`glass-card rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all group ${
                  dragOver ? "border-violet-500/60 bg-violet-500/5 border-dashed border-2 animate-pulse" : "hover:border-violet-500/40"
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-violet-500/10 flex items-center justify-center group-hover:bg-violet-500/20 transition-colors">
                  <Upload className="w-7 h-7 text-violet-400" />
                </div>
                <p className="text-base font-medium text-foreground">
                  Seret & Lepas File MP4
                </p>
                <p className="text-xs text-muted-foreground">
                  atau klik untuk memilih file (maks. 500MB)
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                  aria-label="Unggah file video"
                />
              </div>
            )}
          </div>

          {/* Cloud Import */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Impor Cloud
            </Label>
            <Tabs value={cloudTab} onValueChange={(v) => { setCloudTab(v as "gdrive" | "bunny"); setCloudError(""); setCloudUrl(""); }}>
              <TabsList className="w-full h-8">
                <TabsTrigger value="gdrive" className="text-xs flex-1 gap-1">
                  <Cloud className="w-3 h-3" />
                  Google Drive
                </TabsTrigger>
                <TabsTrigger value="bunny" className="text-xs flex-1 gap-1">
                  <HardDrive className="w-3 h-3" />
                  Bunny.net
                </TabsTrigger>
              </TabsList>
              <TabsContent value="gdrive" className="mt-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <LinkIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Tempel tautan Google Drive..."
                      value={cloudUrl}
                      onChange={(e) => { setCloudUrl(e.target.value); setCloudError(""); }}
                      className="pl-8 h-8 text-xs bg-secondary/50 border-border"
                      aria-label="URL Google Drive"
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCloudConnect}
                    className="h-8 text-xs shrink-0"
                  >
                    Hubungkan
                  </Button>
                </div>
              </TabsContent>
              <TabsContent value="bunny" className="mt-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <LinkIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Tempel URL Bunny.net..."
                      value={cloudUrl}
                      onChange={(e) => { setCloudUrl(e.target.value); setCloudError(""); }}
                      className="pl-8 h-8 text-xs bg-secondary/50 border-border"
                      aria-label="URL Bunny.net"
                    />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCloudConnect}
                    className="h-8 text-xs shrink-0"
                  >
                    Hubungkan
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
            {cloudError && (
              <p className="text-[10px] text-red-400 flex items-center gap-1">
                <XCircle className="w-3 h-3" />
                {cloudError}
              </p>
            )}
          </div>

          <Separator className="bg-border/50" />

          {/* Demo Samples (Tanpa Upload) */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Demo Cepat
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {SAMPLE_PRESETS.map((preset) => (
                <Button
                  key={preset.key}
                  variant={state.activeSample === preset.key ? "default" : "outline"}
                  size="sm"
                  onClick={() => onSetSample(preset.key)}
                  className={`h-auto py-3 flex flex-col items-center gap-1 text-xs ${
                    state.activeSample === preset.key
                      ? "bg-violet-600 hover:bg-violet-700 text-white border-violet-500"
                      : "bg-secondary/50 border-border hover:border-violet-500/40"
                  }`}
                >
                  <span className="text-2xl">{preset.emoji}</span>
                  <span>{preset.label}</span>
                </Button>
              ))}
            </div>
          </div>

          <Separator className="bg-border/50" />

          {/* AI Strategy Config */}
          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Strategi AI
            </Label>
            <div className="space-y-1.5">
              {STRATEGY_OPTIONS.map((opt) => (
                <Card
                  key={opt.value}
                  onClick={() => onSetStrategy(opt.value)}
                  className={`p-2.5 cursor-pointer transition-all border ${
                    state.selectedStrategy === opt.value
                      ? "border-violet-500/60 bg-violet-500/10 shadow-[0_0_12px_rgba(139,92,246,0.15)]"
                      : "border-border bg-secondary/30 hover:border-violet-500/30 hover:bg-secondary/50"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div
                      className={`mt-0.5 w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        state.selectedStrategy === opt.value
                          ? "border-violet-500"
                          : "border-muted-foreground/40"
                      }`}
                    >
                      {state.selectedStrategy === opt.value && (
                        <div className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {opt.icon}
                        <span className="text-xs font-medium">{opt.title}</span>
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {opt.desc}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Custom Prompt (collapsible) */}
          <AnimatePresence>
            {state.selectedStrategy === "custom" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="space-y-2">
                  <button
                    onClick={() => setCustomOpen(!customOpen)}
                    className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                    aria-expanded={customOpen}
                  >
                    {customOpen ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                    Instruksi Kustom
                  </button>
                  <AnimatePresence>
                    {customOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <Textarea
                          placeholder="Tulis instruksi khusus untuk agen AI, misalnya: Fokus pada momen humor dan reaksi penonton..."
                          value={customPrompt}
                          onChange={(e) => onCustomPromptChange(e.target.value)}
                          className="min-h-[70px] text-xs bg-secondary/50 border-border resize-none"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Separator className="bg-border/50" />

          {/* Scan Button */}
          <Button
            onClick={onStartAnalysis}
            disabled={state.isAnalyzing || !state.videoUrl}
            className={`w-full h-12 text-sm font-bold opus-btn-primary border-0 relative ${
              state.videoUrl && !state.isAnalyzing ? "pulse-glow" : ""
            }`}
          >
            {state.isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {state.analysisStage === "uploading"
                  ? "Mengunggah..."
                  : state.analysisStage === "transcribing"
                  ? "Transkripsi Audio..."
                  : state.analysisStage === "analyzing"
                  ? "Analisis AI..."
                  : "Memproses..."}
              </>
            ) : state.analysisStage === "error" ? (
              <>
                <Lightbulb className="w-4 h-4 mr-2" />
                Ulangi Pindai
              </>
            ) : (
              <>
                <Lightbulb className="w-4 h-4 mr-2" />
                Pindai dengan Agen AI
                {state.videoUrl && <span className="shimmer absolute inset-0 rounded-md" />}
              </>
            )}
          </Button>
          {state.analysisStage === "error" && state.analysisError && (
            <p className="text-[11px] text-red-400 mt-1 flex items-start gap-1">
              <XCircle className="w-3 h-3 mt-0.5 shrink-0" />
              <span>{state.analysisError}</span>
            </p>
          )}

          {/* API Key Settings - Collapsible */}
          <div className="space-y-2">
            <button
              onClick={() => setSettingsOpen(!settingsOpen)}
              className="flex items-center gap-1.5 w-full text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
              aria-expanded={settingsOpen}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Pengaturan API</span>
              <div className="flex-1" />
              <div className="flex items-center gap-1">
                {hasAssemblyKey && (
                  <span className="inline-flex items-center gap-0.5 text-[9px] text-emerald-400 font-mono">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    Assembly
                  </span>
                )}
                {hasOpenaiKey && (
                  <span className="inline-flex items-center gap-0.5 text-[9px] text-emerald-400 font-mono">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    OpenAI
                  </span>
                )}
              </div>
              {settingsOpen ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>

            <AnimatePresence>
              {settingsOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <Card className="p-3 space-y-3 border-border/50 bg-secondary/20">
                    {/* AssemblyAI Key */}
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                        <Key className="w-3 h-3 text-violet-400" />
                        AssemblyAI API Key
                      </Label>
                      <p className="text-[10px] text-muted-foreground/60 leading-relaxed">
                        Diperlukan untuk transkripsi audio otomatis. Dapatkan key gratis di{" "}
                        <span className="text-violet-400">assemblyai.com</span>
                      </p>
                      <div className="relative">
                        <Input
                          type={showAssemblyKey ? "text" : "password"}
                          placeholder="Masukkan AssemblyAI API key..."
                          value={state.assemblyApiKey}
                          onChange={(e) => onSetAssemblyApiKey(e.target.value)}
                          className="h-8 text-xs bg-secondary/50 border-border pr-8 font-mono"
                        />
                        <button
                          onClick={() => setShowAssemblyKey(!showAssemblyKey)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label={showAssemblyKey ? "Sembunyikan key" : "Tampilkan key"}
                        >
                          {showAssemblyKey ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      {hasAssemblyKey && (
                        <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          Key tersimpan — transkripsi siap digunakan
                        </div>
                      )}
                    </div>

                    <Separator className="bg-border/30" />

                    {/* OpenAI Key */}
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1.5">
                        <Key className="w-3 h-3 text-cyan-400" />
                        OpenAI API Key
                      </Label>
                      <p className="text-[10px] text-muted-foreground/60 leading-relaxed">
                        Opsional. Digunakan untuk analisis klip lanjutan & penilaian virality oleh GPT.
                      </p>
                      <div className="relative">
                        <Input
                          type={showOpenaiKey ? "text" : "password"}
                          placeholder="Masukkan OpenAI API key..."
                          value={state.openaiApiKey}
                          onChange={(e) => onSetOpenaiApiKey(e.target.value)}
                          className="h-8 text-xs bg-secondary/50 border-border pr-8 font-mono"
                        />
                        <button
                          onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                          aria-label={showOpenaiKey ? "Sembunyikan key" : "Tampilkan key"}
                        >
                          {showOpenaiKey ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      {hasOpenaiKey && (
                        <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          Key tersimpan — fitur lanjutan aktif
                        </div>
                      )}
                    </div>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Separator className="bg-border/50" />

          {/* Terminal Console */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5">
              <Radio className="w-3 h-3 text-muted-foreground" />
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Konsol Terminal
              </Label>
            </div>
            <div ref={terminalRef} className="rounded-lg bg-[oklch(0.08_0.015_270)] border border-violet-500/30 p-3 max-h-48 overflow-y-auto custom-scrollbar">
              <div className="space-y-0.5">
                {state.logs.map((log) => (
                  <LogLineItem key={log.id} log={log} />
                ))}
                <div />
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

function LogLineItem({ log }: { log: LogLine }) {
  const colorMap: Record<string, string> = {
    system: "text-muted-foreground/70",
    success: "text-emerald-400",
    working: "text-violet-400",
    accent: "text-amber-400",
  };

  return (
    <motion.p
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className={`terminal-line ${colorMap[log.type] || "text-muted-foreground"}`}
    >
      {log.message}
    </motion.p>
  );
}
