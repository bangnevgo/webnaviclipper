"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useClipperState } from "@/lib/ai-clipper/use-clipper-state";
import { SAMPLE_VIDEOS } from "@/lib/ai-clipper/data";
import type { SampleKey } from "@/lib/ai-clipper/use-clipper-state";
import { Header } from "@/components/ai-clipper/header";
import { Sidebar } from "@/components/ai-clipper/sidebar";
import { VideoPlayer } from "@/components/ai-clipper/video-player";
import { Timeline } from "@/components/ai-clipper/timeline";
import { ClipsGrid } from "@/components/ai-clipper/clips-grid";
import { AnalyticsDashboard } from "@/components/ai-clipper/analytics-dashboard";
import { EditorDialog } from "@/components/ai-clipper/editor-dialog";
import { ExportDialog } from "@/components/ai-clipper/export-dialog";
import { CommandPalette } from "@/components/ai-clipper/command-palette";
import { Button } from "@/components/ui/button";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/components/ui/resizable";
import { Menu, X, GripVertical, Sparkles } from "lucide-react";

export default function Home() {
  const {
    state,
    setSample,
    setLocalFile,
    setCloudVideo,
    clearVideo,
    setStrategy,
    setVideoDuration,
    setCurrentTime,
    setTrimRange,
    setReframingMode,
    setSubtitleStyle,
    setCropX,
    setWatermark,
    setAutoEmoji,
    setActiveClip,
    toggleClipSelection,
    selectAllClips,
    deselectAllClips,
    deleteClip,
    deleteSelectedClips,
    updateClipSubtitles,
    setVolume,
    setPlaybackRate,
    setTimelineZoom,
    seekTo,
    startAnalysis,
    startExport,
    cancelExport,
    resetExport,
    appendLog,
    setAssemblyApiKey,
    setOpenaiApiKey,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useClipperState();

  const [customPrompt, setCustomPrompt] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [sidebarSettingsOpen, setSidebarSettingsOpen] = useState(false);

  // Welcome toast on mount
  const hasWelcomed = useRef(false);
  useEffect(() => {
    if (!hasWelcomed.current) {
      hasWelcomed.current = true;
      toast("Selamat datang!", {
        description: "AI Video Clipper siap membantu Anda membuat klip viral",
        icon: <Sparkles className="w-4 h-4" />,
      });
    }
  }, []);

  // Get current spikes based on active sample
  const currentSpikes =
    state.activeSample in SAMPLE_VIDEOS
      ? SAMPLE_VIDEOS[state.activeSample as SampleKey]?.spikes || []
      : [];

  // No auto-load — user must select a video source manually

  // Show toast when analysis completes
  useEffect(() => {
    if (!state.isAnalyzing && state.clips.length > 0) {
      toast.success("Analisis selesai!", {
        description: `${state.clips.length} klip terdeteksi dengan skor rata-rata ${Math.round(state.clips.reduce((s, c) => s + c.score, 0) / state.clips.length)}`,
      });
    }
  }, [state.isAnalyzing, state.clips]);

  // Handle cloud connection with toast
  const handleCloudVideo = useCallback(
    (provider: "gdrive" | "bunny", url: string) => {
      setCloudVideo(provider, url);
      const providerLabel = provider === "gdrive" ? "Google Drive" : "Bunny.net";
      appendLog(
        `[SUCCESS] Terhubung ke ${providerLabel}. Video berhasil dimuat dari cloud.`,
        "success"
      );
      toast.success("Video berhasil dimuat!", {
        description: `Terhubung ke ${providerLabel}`,
      });
    },
    [setCloudVideo, appendLog]
  );

  // Handle edit clip
  const handleEditClip = useCallback(
    (index: number) => {
      setActiveClip(index);
      setEditorOpen(true);
    },
    [setActiveClip]
  );

  // Handle export from editor
  const handleExportFromEditor = useCallback(() => {
    setEditorOpen(false);
    setExportOpen(true);
    startExport();
    toast.info("Memulai ekspor video...", {
      description: "Mohon tunggu, agen AI sedang memproses",
    });
  }, [startExport]);

  // Handle export clip directly
  const handleExportClip = useCallback(
    (index: number) => {
      setActiveClip(index);
      setExportOpen(true);
      startExport();
      toast.info("Memulai ekspor video...", {
        description: "Mohon tunggu, agen AI sedang memproses",
      });
    },
    [setActiveClip, startExport]
  );

  // Handle bulk export
  const handleBulkExport = useCallback(() => {
    setExportOpen(true);
    startExport();
    appendLog(
      `[SYSTEM] Mengekspor ${state.selectedClipIndexes.size} klip terpilih...`,
      "working"
    );
    toast.info(`Mengekspor ${state.selectedClipIndexes.size} klip...`, {
      description: "Memproses klip terpilih",
    });
  }, [startExport, appendLog, state.selectedClipIndexes.size]);

  // Handle scan with toast
  const handleScan = useCallback(() => {
    if (!state.videoUrl) {
      toast.error("Tidak ada video!", {
        description: "Muat video terlebih dahulu sebelum memindai",
      });
      return;
    }
    startAnalysis(customPrompt);
    toast("Memulai analisis AI...", {
      description: "Mengunggah, transkripsi, & analisis via AssemblyAI + OpenRouter",
    });
  }, [startAnalysis, state.videoUrl, customPrompt]);

  // Handle undo with toast
  const handleUndo = useCallback(() => {
    undo();
    toast("Tindakan dibatalkan", { description: "Undo berhasil" });
  }, [undo]);

  // Handle redo with toast
  const handleRedo = useCallback(() => {
    redo();
    toast("Tindakan diulangi", { description: "Redo berhasil" });
  }, [redo]);

  // Handle delete clip with toast
  const handleDeleteClip = useCallback(
    (index: number) => {
      deleteClip(index);
      toast.success("Klip dihapus", { description: `Klip #${index + 1} telah dihapus` });
    },
    [deleteClip]
  );

  // Handle delete selected with toast
  const handleDeleteSelected = useCallback(() => {
    const count = state.selectedClipIndexes.size;
    deleteSelectedClips();
    toast.success(`${count} klip dihapus`, { description: "Klip terpilih telah dihapus" });
  }, [deleteSelectedClips, state.selectedClipIndexes.size]);

  // Show toast when export completes
  useEffect(() => {
    if (state.exportProgress >= 100 && state.isExporting) {
      toast.success("Ekspor berhasil!", {
        description: "Video pendek Anda siap diunduh",
      });
    }
  }, [state.exportProgress, state.isExporting]);

  // Get active clip data
  const activeClip =
    state.activeClipIndex !== null ? state.clips[state.activeClipIndex] : null;

  return (
    <div className="flex flex-col h-screen overflow-hidden relative">
      {/* Skip to content for accessibility */}
      <a href="#main-content" className="skip-to-content">
        Langsung ke konten utama
      </a>

      {/* Ambient background effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-[700px] h-[700px] bg-violet-600/12 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[100px] translate-x-1/3 -translate-y-1/3" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-fuchsia-600/8 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-1/2 w-[600px] h-[300px] bg-violet-900/6 rounded-full blur-[150px] translate-x-1/2 translate-y-1/3" />
      </div>

      {/* Header */}
      <Header
        isAnalyzing={state.isAnalyzing}
        onScan={handleScan}
        onCommandPalette={() => setCommandPaletteOpen(true)}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      {/* Main Layout with Resizable Panels */}
      <div className="flex flex-1 overflow-hidden relative z-10">
        {/* Mobile sidebar toggle */}
        <Button
          variant="ghost"
          size="icon"
          className="fixed top-16 left-2 z-40 lg:hidden bg-card/80 backdrop-blur-sm border border-border/50 h-8 w-8"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? "Tutup sidebar" : "Buka sidebar"}
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>

        {/* Desktop: Resizable Panels */}
        <div className="hidden lg:flex flex-1">
          <ResizablePanelGroup direction="horizontal" className="h-full">
            {/* Sidebar Panel */}
            <ResizablePanel
              defaultSize={25}
              minSize={18}
              maxSize={40}
              className="min-w-[280px]"
            >
              <div className="h-full border-r border-border/50 bg-card/80 backdrop-blur-md">
                <Sidebar
                  state={state}
                  onSetSample={(key) => {
                    setSample(key);
                    toast.success("Video dimuat", {
                      description: `Sampel "${key}" berhasil dimuat`,
                    });
                  }}
                  onSetLocalFile={(url, name, size) => {
                    setLocalFile(url, name, size);
                    toast.success("Video lokal dimuat!", {
                      description: `${name} (${(size / (1024 * 1024)).toFixed(1)} MB)`,
                    });
                  }}
                  onSetCloudVideo={handleCloudVideo}
                  onSetStrategy={setStrategy}
                  onStartAnalysis={handleScan}
                  onClearVideo={() => {
                    clearVideo();
                    toast("Video dihapus", { description: "Silakan muat video baru" });
                  }}
                  customPrompt={customPrompt}
                  onCustomPromptChange={setCustomPrompt}
                  onSetAssemblyApiKey={(key) => {
                    setAssemblyApiKey(key);
                    if (key.trim()) toast.success("API key tersimpan", { description: "AssemblyAI key tersimpan" });
                  }}
                  onSetOpenaiApiKey={(key) => {
                    setOpenaiApiKey(key);
                    if (key.trim()) toast.success("API key tersimpan", { description: "OpenAI key tersimpan" });
                  }}
                />
              </div>
            </ResizablePanel>

            {/* Resize Handle */}
            <ResizableHandle
              withHandle
              className="bg-border/30 hover:bg-violet-500/20 transition-colors data-[resize-handle-state=hover]:bg-violet-500/30 data-[resize-handle-state=drag]:bg-violet-500/40"
            />

            {/* Main Workspace Panel */}
            <ResizablePanel defaultSize={75} minSize={50}>
              <main id="main-content" className="h-full overflow-y-auto p-6 sm:p-8 space-y-5">
                {/* Video Player */}
                <VideoPlayer
                  videoUrl={state.videoUrl}
                  videoDuration={state.videoDuration}
                  trimStart={state.trimStart}
                  trimEnd={state.trimEnd}
                  currentTime={state.currentTime}
                  volume={state.volume}
                  playbackRate={state.playbackRate}
                  onTimeUpdate={setCurrentTime}
                  onDurationChange={setVideoDuration}
                  onVolumeChange={setVolume}
                  onPlaybackRateChange={setPlaybackRate}
                  onSeek={seekTo}
                />

                {/* Timeline */}
                {state.videoUrl && (
                  <Timeline
                    duration={state.videoDuration}
                    trimStart={state.trimStart}
                    trimEnd={state.trimEnd}
                    currentTime={state.currentTime}
                    spikes={currentSpikes}
                    zoom={state.timelineZoom}
                    onTrimChange={setTrimRange}
                    onSeek={seekTo}
                    onZoomChange={setTimelineZoom}
                  />
                )}

                {/* Analytics Dashboard */}
                <AnalyticsDashboard clips={state.clips} />

                {/* Clips Grid */}
                <ClipsGrid
                  clips={state.clips}
                  selectedIndexes={state.selectedClipIndexes}
                  videoUrl={state.videoUrl}
                  onEditClip={handleEditClip}
                  onExportClip={handleExportClip}
                  onToggleSelection={toggleClipSelection}
                  onSelectAll={selectAllClips}
                  onDeselectAll={deselectAllClips}
                  onDeleteClip={handleDeleteClip}
                  onDeleteSelected={handleDeleteSelected}
                  onBulkExport={handleBulkExport}
                />
              </main>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>

        {/* Mobile: Sidebar overlay */}
        <aside
          className={`lg:hidden fixed inset-y-0 left-0 top-[49px] z-30 w-[400px] max-w-[85vw] border-r border-border/50 bg-card/80 backdrop-blur-md transform transition-transform duration-200 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <Sidebar
            state={state}
            onSetSample={(key) => {
              setSample(key);
              setSidebarOpen(false);
              toast.success("Video dimuat", { description: `Sampel "${key}" berhasil dimuat` });
            }}
            onSetLocalFile={(url, name, size) => {
              setLocalFile(url, name, size);
              toast.success("Video lokal dimuat!", { description: name });
            }}
            onSetCloudVideo={handleCloudVideo}
            onSetStrategy={setStrategy}
            onStartAnalysis={handleScan}
            onClearVideo={() => {
              clearVideo();
              toast("Video dihapus");
            }}
            customPrompt={customPrompt}
            onCustomPromptChange={setCustomPrompt}
            onSetAssemblyApiKey={setAssemblyApiKey}
            onSetOpenaiApiKey={setOpenaiApiKey}
          />
        </aside>

        {/* Mobile main workspace */}
        <main id="main-content-mobile" className="lg:hidden flex-1 overflow-y-auto p-6 sm:p-8 space-y-5">
          <VideoPlayer
            videoUrl={state.videoUrl}
            videoDuration={state.videoDuration}
            trimStart={state.trimStart}
            trimEnd={state.trimEnd}
            currentTime={state.currentTime}
            volume={state.volume}
            playbackRate={state.playbackRate}
            onTimeUpdate={setCurrentTime}
            onDurationChange={setVideoDuration}
            onVolumeChange={setVolume}
            onPlaybackRateChange={setPlaybackRate}
            onSeek={seekTo}
          />
          {state.videoUrl && (
            <Timeline
              duration={state.videoDuration}
              trimStart={state.trimStart}
              trimEnd={state.trimEnd}
              currentTime={state.currentTime}
              spikes={currentSpikes}
              zoom={state.timelineZoom}
              onTrimChange={setTrimRange}
              onSeek={seekTo}
              onZoomChange={setTimelineZoom}
            />
          )}
          <AnalyticsDashboard clips={state.clips} />
          <ClipsGrid
            clips={state.clips}
            selectedIndexes={state.selectedClipIndexes}
            videoUrl={state.videoUrl}
            onEditClip={handleEditClip}
            onExportClip={handleExportClip}
            onToggleSelection={toggleClipSelection}
            onSelectAll={selectAllClips}
            onDeselectAll={deselectAllClips}
            onDeleteClip={handleDeleteClip}
            onDeleteSelected={handleDeleteSelected}
            onBulkExport={handleBulkExport}
          />
        </main>

        {/* Overlay for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </div>

      {/* Editor Dialog */}
      <EditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        state={state}
        clip={activeClip}
        clipIndex={state.activeClipIndex}
        videoUrl={state.videoUrl}
        onReframingModeChange={setReframingMode}
        onSubtitleStyleChange={setSubtitleStyle}
        onCropXChange={setCropX}
        onWatermarkChange={setWatermark}
        onAutoEmojiChange={setAutoEmoji}
        onUpdateSubtitles={updateClipSubtitles}
        onExport={handleExportFromEditor}
      />

      {/* Export Dialog */}
      <ExportDialog
        open={exportOpen}
        onOpenChange={(open) => {
          setExportOpen(open);
          if (!open && state.exportProgress >= 100) {
            resetExport();
          }
        }}
        isExporting={state.isExporting}
        exportProgress={state.exportProgress}
        clip={activeClip}
        onReset={resetExport}
        onCancel={cancelExport}
      />

      {/* Command Palette */}
      <CommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        onScan={handleScan}
        onSelectAllClips={selectAllClips}
        onClearVideo={() => {
          clearVideo();
          toast("Video dihapus");
        }}
        onToggleSettings={() => {
          setSidebarSettingsOpen((prev) => !prev);
          if (!sidebarOpen) setSidebarOpen(true);
        }}
        onBulkExport={handleBulkExport}
        onDeleteSelected={handleDeleteSelected}
        hasVideo={!!state.videoUrl}
        hasClips={state.clips.length > 0}
        isAnalyzing={state.isAnalyzing}
      />
    </div>
  );
}
