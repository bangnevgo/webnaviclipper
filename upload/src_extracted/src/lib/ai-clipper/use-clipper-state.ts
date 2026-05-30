"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  ClipData,
  SAMPLE_VIDEOS,
  LogLine,
  LogType,
} from "./data";
import { generateId } from "./utils";

export type CloudProvider = "gdrive" | "bunny" | null;
export type Strategy = "viral" | "deep" | "custom";
export type ReframingMode = "manual" | "auto" | "split";
export type SubtitleStyle = "tiktok" | "beast" | "clean";
export type SampleKey = "podcast" | "cooking" | "tech";

// Undo/Redo history types
interface HistoryEntry {
  clips: ClipData[];
  selectedClipIndexes: number[];
  activeClipIndex: number | null;
}

const MAX_HISTORY = 50;

export type AnalysisStage =
  | "idle"
  | "uploading"
  | "transcribing"
  | "analyzing"
  | "complete"
  | "error";

export interface ClipperState {
  activeSample: SampleKey | "local" | "gdrive" | "bunny";
  videoUrl: string;
  videoFileName: string;
  videoFileSize: number;
  videoDuration: number;
  cloudProvider: CloudProvider;
  trimStart: number;
  trimEnd: number;
  currentTime: number;
  isAnalyzing: boolean;
  analysisStage: AnalysisStage;
  analysisError: string;
  uploadedFilePath: string;
  uploadedServerUrl: string;
  selectedStrategy: Strategy;
  clips: ClipData[];
  selectedClipIndexes: Set<number>;
  activeClipIndex: number | null;
  reframingMode: ReframingMode;
  brandWatermark: string;
  autoEmojiEnabled: boolean;
  subtitleStyle: SubtitleStyle;
  cropXPercent: number;
  activeSubtitles: { text: string; start: number; end: number }[];
  logs: LogLine[];
  isExporting: boolean;
  exportProgress: number;
  exportCancelled: boolean;
  assemblyApiKey: string;
  openaiApiKey: string;
  volume: number;
  playbackRate: number;
  timelineZoom: number;
}

let logIdCounter = 0;

function loadFromLocalStorage(key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function saveToLocalStorage(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // Silently fail
  }
}

// Helper to create a history snapshot from state
function createSnapshot(state: ClipperState): HistoryEntry {
  return {
    clips: state.clips.map((c) => ({ ...c, subtitles: [...c.subtitles] })),
    selectedClipIndexes: Array.from(state.selectedClipIndexes),
    activeClipIndex: state.activeClipIndex,
  };
}

// Helper to restore a history snapshot to state
function applySnapshot(state: ClipperState, snapshot: HistoryEntry): ClipperState {
  return {
    ...state,
    clips: snapshot.clips.map((c) => ({ ...c, subtitles: [...c.subtitles] })),
    selectedClipIndexes: new Set(snapshot.selectedClipIndexes),
    activeClipIndex: snapshot.activeClipIndex,
  };
}

export function useClipperState() {
  const exportTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analysisTimerRefs = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Undo/Redo history
  const undoStackRef = useRef<HistoryEntry[]>([]);
  const redoStackRef = useRef<HistoryEntry[]>([]);
  const skipSnapshotRef = useRef(false);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (exportTimerRef.current) clearInterval(exportTimerRef.current);
      analysisTimerRefs.current.forEach(clearTimeout);
    };
  }, []);

  const [state, setState] = useState<ClipperState>({
    activeSample: "podcast",
    videoUrl: "",
    videoFileName: "",
    videoFileSize: 0,
    videoDuration: 0,
    cloudProvider: null,
    trimStart: 0,
    trimEnd: 15,
    currentTime: 0,
    isAnalyzing: false,
    analysisStage: "idle",
    analysisError: "",
    uploadedFilePath: "",
    uploadedServerUrl: "",
    selectedStrategy: "viral",
    clips: [],
    selectedClipIndexes: new Set(),
    activeClipIndex: null,
    reframingMode: "manual",
    brandWatermark: "@shorts_ai",
    autoEmojiEnabled: true,
    subtitleStyle: "tiktok",
    cropXPercent: 50,
    activeSubtitles: [],
    logs: [
      {
        id: "init-1",
        message: "[SYSTEM] Menunggu video dan parameter input...",
        type: "system",
        timestamp: Date.now(),
      },
      {
        id: "init-2",
        message:
          "[AGENT] Mode: Siap. Pilih sampel video atau unggah file MP4 untuk memulai pemindaian otomatis.",
        type: "success",
        timestamp: Date.now(),
      },
    ],
    isExporting: false,
    exportProgress: 0,
    exportCancelled: false,
    assemblyApiKey: "",
    openaiApiKey: "",
    volume: 1,
    playbackRate: 1,
    timelineZoom: 1,
  });

  // Load API keys from localStorage on mount
  useEffect(() => {
    const assemblyKey = loadFromLocalStorage("ai-clipper-assembly-key", "");
    const openaiKey = loadFromLocalStorage("ai-clipper-openai-key", "");
    if (assemblyKey || openaiKey) {
      setState((prev) => ({
        ...prev,
        assemblyApiKey: assemblyKey,
        openaiApiKey: openaiKey,
      }));
    }
  }, []);

  const appendLog = useCallback((message: string, type: LogType) => {
    const id = `log-${++logIdCounter}`;
    setState((prev) => ({
      ...prev,
      logs: [
        ...prev.logs,
        { id, message, type, timestamp: Date.now() },
      ],
    }));
  }, []);

  // Helper: push current state to undo stack before a clip change
  const pushUndo = useCallback(() => {
    if (skipSnapshotRef.current) {
      skipSnapshotRef.current = false;
      return;
    }
    setState((prev) => {
      undoStackRef.current.push(createSnapshot(prev));
      if (undoStackRef.current.length > MAX_HISTORY) {
        undoStackRef.current.shift();
      }
      // Clear redo stack on new action
      redoStackRef.current = [];
      return prev; // no state change
    });
  }, []);

  const setSample = useCallback(
    (sampleKey: SampleKey) => {
      const sample = SAMPLE_VIDEOS[sampleKey];
      if (!sample) return;
      pushUndo();
    setState((prev) => ({
        ...prev,
        activeSample: sampleKey,
        videoUrl: sample.url,
        videoFileName: `sample_${sampleKey}.mp4`,
        videoFileSize: 0,
        clips: [],
        selectedClipIndexes: new Set(),
        activeClipIndex: null,
        trimStart: 0,
        trimEnd: 15,
        analysisStage: "idle",
        analysisError: "",
        uploadedFilePath: "",
        uploadedServerUrl: "",
      }));
      appendLog(
        `[SYSTEM] Memuat sampel video: "${sampleKey.toUpperCase()}"`,
        "system"
      );
      appendLog(
        `[AGENT] Sampel dimuat. Klik "Pindai" untuk analisi via AssemblyAI + OpenRouter AI.`,
        "success"
      );
    },
    [appendLog, pushUndo]
  );

  const setLocalFile = useCallback(
    (url: string, name: string, size: number) => {
      pushUndo();
      setState((prev) => ({
        ...prev,
        activeSample: "local",
        videoUrl: url,
        videoFileName: name,
        videoFileSize: size,
        clips: [],
        selectedClipIndexes: new Set(),
        activeClipIndex: null,
        analysisStage: "idle",
        analysisError: "",
      }));
      appendLog(
        `[SYSTEM] Video lokal berhasil dimuat: "${name}" (${(size / (1024 * 1024)).toFixed(1)} MB)`,
        "system"
      );
      appendLog(
        "[AGENT] Video siap. Klik 'Pindai' untuk memulai transkripsi & analisis AI.",
        "success"
      );
    },
    [appendLog, pushUndo]
  );

  const setCloudVideo = useCallback(
    (provider: CloudProvider, url: string) => {
      pushUndo();
      setState((prev) => ({
        ...prev,
        cloudProvider: provider,
        activeSample: provider === "gdrive" ? "gdrive" : "bunny",
        videoUrl: url,
        videoFileName: url.split("/").pop() || "cloud_video.mp4",
        videoFileSize: 0,
        clips: [],
        selectedClipIndexes: new Set(),
        activeClipIndex: null,
        analysisStage: "idle",
        analysisError: "",
      }));
      appendLog(
        `[SYSTEM] Video cloud dimuat dari ${provider === "gdrive" ? "Google Drive" : "Bunny.net"}`,
        "system"
      );
      appendLog(
        "[AGENT] Klik 'Pindai' untuk memulai analisis.",
        "success"
      );
    },
    [pushUndo, appendLog]
  );

  const clearVideo = useCallback(() => {
    pushUndo();
    setState((prev) => ({
      ...prev,
      videoUrl: "",
      videoFileName: "",
      videoFileSize: 0,
      videoDuration: 0,
      clips: [],
      selectedClipIndexes: new Set(),
      activeClipIndex: null,
      trimStart: 0,
      trimEnd: 15,
      currentTime: 0,
      isAnalyzing: false,
      analysisStage: "idle",
      analysisError: "",
      uploadedFilePath: "",
      uploadedServerUrl: "",
    }));
    appendLog("[SYSTEM] Video dihapus. Silakan muat video baru.", "system");
  }, [appendLog, pushUndo]);

  const setStrategy = useCallback(
    (strategy: Strategy) => {
      setState((prev) => ({ ...prev, selectedStrategy: strategy }));
      const labels: Record<Strategy, string> = {
        viral: "Viral Shorts Creator (Fokus pada retensi cepat, humor, punchline).",
        deep: "Deep Insight Highlight (Mencari kutipan bernilai tinggi, edukatif, dan filosofis).",
        custom: "Agen Kustom. Silakan tulis instruksi spesifik Anda di kolom input.",
      };
      appendLog(`[AGENT] Strategi aktif: ${labels[strategy]}`, "success");
    },
    [appendLog]
  );

  const setVideoDuration = useCallback((duration: number) => {
    setState((prev) => ({
      ...prev,
      videoDuration: duration,
      trimStart: 0,
      trimEnd: Math.min(15, duration),
    }));
  }, []);

  const setCurrentTime = useCallback((time: number) => {
    setState((prev) => ({ ...prev, currentTime: time }));
  }, []);

  const setTrimRange = useCallback((start: number, end: number) => {
    setState((prev) => ({ ...prev, trimStart: start, trimEnd: end }));
  }, []);

  const setReframingMode = useCallback((mode: ReframingMode) => {
    setState((prev) => ({ ...prev, reframingMode: mode }));
  }, []);

  const setSubtitleStyle = useCallback((style: SubtitleStyle) => {
    setState((prev) => ({ ...prev, subtitleStyle: style }));
  }, []);

  const setCropX = useCallback((pct: number) => {
    setState((prev) => ({ ...prev, cropXPercent: pct }));
  }, []);

  const setWatermark = useCallback((text: string) => {
    setState((prev) => ({ ...prev, brandWatermark: text }));
  }, []);

  const setAutoEmoji = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, autoEmojiEnabled: enabled }));
  }, []);

  const setActiveClip = useCallback((index: number | null) => {
    setState((prev) => ({ ...prev, activeClipIndex: index }));
  }, []);

  const toggleClipSelection = useCallback((index: number) => {
    setState((prev) => {
      const newSet = new Set(prev.selectedClipIndexes);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return { ...prev, selectedClipIndexes: newSet };
    });
  }, []);

  const selectAllClips = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedClipIndexes: new Set(prev.clips.map((_, i) => i)),
    }));
  }, []);

  const deselectAllClips = useCallback(() => {
    setState((prev) => ({
      ...prev,
      selectedClipIndexes: new Set(),
    }));
  }, []);

  const deleteClip = useCallback(
    (index: number) => {
      pushUndo();
      setState((prev) => {
        const newClips = prev.clips.filter((_, i) => i !== index);
        const newSet = new Set<number>();
        prev.selectedClipIndexes.forEach((i) => {
          if (i < index) newSet.add(i);
          else if (i > index) newSet.add(i - 1);
        });
        return {
          ...prev,
          clips: newClips,
          selectedClipIndexes: newSet,
          activeClipIndex:
            prev.activeClipIndex === index
              ? null
              : prev.activeClipIndex !== null && prev.activeClipIndex > index
              ? prev.activeClipIndex - 1
              : prev.activeClipIndex,
        };
      });
      appendLog(`[SYSTEM] Klip #${index + 1} dihapus.`, "system");
    },
    [appendLog, pushUndo]
  );

  const deleteSelectedClips = useCallback(() => {
    pushUndo();
    setState((prev) => {
      const indexes = Array.from(prev.selectedClipIndexes).sort((a, b) => b - a);
      let newClips = [...prev.clips];
      for (const idx of indexes) {
        newClips.splice(idx, 1);
      }
      return {
        ...prev,
        clips: newClips,
        selectedClipIndexes: new Set(),
        activeClipIndex: null,
      };
    });
    appendLog(`[SYSTEM] Klip terpilih dihapus.`, "system");
  }, [appendLog, pushUndo]);

  const updateClipSubtitles = useCallback(
    (clipIndex: number, subtitles: { text: string; start: number; end: number }[]) => {
      pushUndo();
      setState((prev) => {
        const newClips = [...prev.clips];
        if (newClips[clipIndex]) {
          newClips[clipIndex] = { ...newClips[clipIndex], subtitles };
        }
        return { ...prev, clips: newClips };
      });
    },
    [pushUndo]
  );

  // Reorder clips
  const reorderClips = useCallback(
    (fromIndex: number, toIndex: number) => {
      pushUndo();
      setState((prev) => {
        const newClips = [...prev.clips];
        const [moved] = newClips.splice(fromIndex, 1);
        newClips.splice(toIndex, 0, moved);

        // Update selected indexes
        const newSet = new Set<number>();
        prev.selectedClipIndexes.forEach((i) => {
          if (i === fromIndex) {
            newSet.add(toIndex);
          } else if (fromIndex < toIndex) {
            // Moving down: shift indexes between fromIndex+1 and toIndex up by 1
            if (i > fromIndex && i <= toIndex) {
              newSet.add(i - 1);
            } else {
              newSet.add(i);
            }
          } else {
            // Moving up: shift indexes between toIndex and fromIndex-1 down by 1
            if (i >= toIndex && i < fromIndex) {
              newSet.add(i + 1);
            } else {
              newSet.add(i);
            }
          }
        });

        // Update active clip index
        let newActive = prev.activeClipIndex;
        if (newActive !== null) {
          if (newActive === fromIndex) {
            newActive = toIndex;
          } else if (fromIndex < toIndex) {
            if (newActive > fromIndex && newActive <= toIndex) newActive--;
          } else {
            if (newActive >= toIndex && newActive < fromIndex) newActive++;
          }
        }

        return {
          ...prev,
          clips: newClips,
          selectedClipIndexes: newSet,
          activeClipIndex: newActive,
        };
      });
    },
    [pushUndo]
  );

  const setVolume = useCallback((volume: number) => {
    setState((prev) => ({ ...prev, volume }));
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setState((prev) => ({ ...prev, playbackRate: rate }));
  }, []);

  const setTimelineZoom = useCallback((zoom: number) => {
    setState((prev) => ({ ...prev, timelineZoom: zoom }));
  }, []);

  const seekTo = useCallback((time: number) => {
    setState((prev) => ({
      ...prev,
      currentTime: Math.max(0, Math.min(time, prev.videoDuration)),
    }));
  }, []);

  const startAnalysis = useCallback(
    async (customPrompt?: string) => {
      // Get fresh state to avoid stale closure
      let snap: ClipperState | null = null;
      setState((prev) => {
        if (prev.isAnalyzing || !prev.videoUrl) return prev;
        snap = { ...prev };
        return {
          ...prev,
          isAnalyzing: true,
          analysisStage: "uploading",
          analysisError: "",
          clips: [],
          selectedClipIndexes: new Set(),
          activeClipIndex: null,
        };
      });
      if (!snap || !snap.videoUrl) {
        if (snap && !snap.videoUrl) {
          appendLog("[ERROR] Tidak ada video yang dimuat.", "system");
        }
        return;
      }

      setState((prev) => ({
        ...prev,
        isAnalyzing: true,
        analysisStage: "uploading",
        analysisError: "",
        clips: [],
        selectedClipIndexes: new Set(),
        activeClipIndex: null,
      }));

      analysisTimerRefs.current.forEach(clearTimeout);
      analysisTimerRefs.current = [];

      try {
        let serverFilePath = snap.uploadedFilePath;
        let serverVideoUrl = snap.uploadedServerUrl;

        // Step 1: Upload to server if local file (blob URL)
        if (snap.activeSample === "local" && snap.videoUrl.startsWith("blob:")) {
          appendLog("[AGENT] Mengunggah video ke server...", "working");

          // Fetch the blob URL and send to server
          const blob = await fetch(snap.videoUrl).then((r) => r.blob());
          const formData = new FormData();
          formData.append("file", new File([blob], snap.videoFileName, { type: blob.type }));
          formData.append("duration", String(snap.videoDuration));

          const uploadRes = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          if (!uploadRes.ok) {
            const err = await uploadRes.text();
            throw new Error(`Upload gagal: ${err}`);
          }

          const uploadData = await uploadRes.json();
          if (!uploadData.success) {
            throw new Error(uploadData.error || "Upload gagal");
          }

          serverFilePath = uploadData.filePath;
          serverVideoUrl = uploadData.fileUrl;

          setState((prev) => ({
            ...prev,
            uploadedFilePath: serverFilePath,
            uploadedServerUrl: serverVideoUrl,
          }));

          appendLog(
            `[SUCCESS] Video terunggah: ${uploadData.filename} (${(uploadData.size / (1024 * 1024)).toFixed(1)} MB)`,
            "success"
          );
        }

        // Step 2: Transcribe via AssemblyAI
        setState((prev) => ({ ...prev, analysisStage: "transcribing" }));
        appendLog("[AGENT] Memulai transkripsi via AssemblyAI...", "working");

        let sentences: { text: string; start: number; end: number }[] = [];
        let videoDuration = snap.videoDuration;
        let transcribeMeta: Record<string, unknown> = {};

        // Build transcribe request: local file → filePath, cloud/sample → videoUrl
        const transcribeBody: Record<string, unknown> = {};
        if (serverFilePath) {
          transcribeBody.filePath = serverFilePath;
          appendLog("[AGENT] Mengirim file lokal ke AssemblyAI...", "working");
        } else {
          transcribeBody.videoUrl = snap.videoUrl;
          appendLog("[AGENT] Mengirim URL video ke AssemblyAI...", "working");
        }

        const transcribeRes = await fetch("/api/transcribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(transcribeBody),
        });

        if (transcribeRes.ok) {
          const td = await transcribeRes.json();
          if (td.success) {
            sentences = td.sentences || [];
            if (td.duration) videoDuration = td.duration;
            transcribeMeta = {
              chapters: td.chapters || [],
              summary: td.summary || null,
              sentiments: td.sentiment_analysis_results || [],
              entities: td.entities || [],
              keyPhrases: td.key_phrases || [],
            };
            setState((prev) => ({
              ...prev,
              videoDuration: videoDuration || prev.videoDuration,
              trimEnd: Math.min(15, videoDuration || prev.videoDuration),
            }));
            appendLog(`[SUCCESS] Transkripsi: ${sentences.length} kalimat`, "success");
            if (transcribeMeta.chapters) {
              appendLog(`[INFO] ${(transcribeMeta.chapters as unknown[]).length} chapter terdeteksi`, "system");
            }
          } else {
            appendLog(`[WARN] Transkripsi: ${td.error}`, "accent");
          }
        } else {
          const errText = await transcribeRes.text();
          console.error("Transcribe error:", transcribeRes.status, errText);
          appendLog("[WARN] Transkripsi gagal. Analisis tanpa transkripsi.", "accent");
        }

        // Step 3: Analyze via OpenRouter AI
        setState((prev) => ({ ...prev, analysisStage: "analyzing" }));
        appendLog("[AGENT] Menganalisis konten via AI...", "working");

        const analyzeRes = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sentences,
            strategy: snap.selectedStrategy,
            duration: videoDuration,
            userPrompt: customPrompt,
            ...transcribeMeta,
          }),
        });

        if (!analyzeRes.ok) {
          throw new Error(`Analisis AI gagal (${analyzeRes.status})`);
        }

        const analyzeData = await analyzeRes.json();
        if (!analyzeData.success) {
          throw new Error(analyzeData.error || "Analisis gagal");
        }

        const newClips: ClipData[] = (analyzeData.data.clips || []).map(
          (c: ClipData) => ({
            ...c,
            subtitles: c.subtitles || [],
            diagnostics: c.diagnostics || {
              hook: c.score,
              pacing: c.score,
              relevance: c.score,
              takeaway: c.justification,
            },
          })
        );

        if (newClips.length === 0) {
          appendLog("[WARN] AI tidak menemukan klik yang cocok. Coba strategi lain.", "accent");
        }

        // Save to undo stack
        undoStackRef.current.push(createSnapshot(state));
        if (undoStackRef.current.length > MAX_HISTORY) {
          undoStackRef.current.shift();
        }
        redoStackRef.current = [];

        setState((prev) => ({
          ...prev,
          isAnalyzing: false,
          analysisStage: "complete",
          clips: newClips,
          selectedClipIndexes: new Set(),
          activeClipIndex: null,
          videoDuration: videoDuration || prev.videoDuration,
          trimEnd: Math.min(15, videoDuration || prev.videoDuration),
        }));

        appendLog(
          `[SUCCESS] Analisis selesai: ${newClips.length} klip terdeteksi`,
          "success"
        );
        if (newClips.length > 0) {
          const avgScore = Math.round(
            newClips.reduce((s: number, c: ClipData) => s + c.score, 0) / newClips.length
          );
          appendLog(
            `[AGENT] Skor rata-rata: ${avgScore}. Pilih klik terbaik dan mulai ekspor!`,
            "accent"
          );
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Terjadi kesalahan tidak diketahui";
        setState((prev) => ({
          ...prev,
          isAnalyzing: false,
          analysisStage: "error",
          analysisError: message,
        }));
        appendLog(`[ERROR] ${message}`, "system");
      }
    },
    [appendLog, state]
  );

  const startExport = useCallback(() => {
    if (exportTimerRef.current) clearInterval(exportTimerRef.current);

    setState((prev) => ({
      ...prev,
      isExporting: true,
      exportProgress: 0,
      exportCancelled: false,
    }));

    const totalDuration = 6000;
    const interval = 100;
    let progress = 0;

    exportTimerRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.exportCancelled) {
          if (exportTimerRef.current) clearInterval(exportTimerRef.current);
          return { ...prev, isExporting: false, exportProgress: 0, exportCancelled: false };
        }
        progress += (interval / totalDuration) * 100;
        if (progress >= 100) {
          progress = 100;
          if (exportTimerRef.current) clearInterval(exportTimerRef.current);
          return { ...prev, exportProgress: 100 };
        }
        return { ...prev, exportProgress: progress };
      });
    }, interval);
  }, []);

  const cancelExport = useCallback(() => {
    setState((prev) => ({ ...prev, exportCancelled: true }));
  }, []);

  const resetExport = useCallback(() => {
    if (exportTimerRef.current) clearInterval(exportTimerRef.current);
    setState((prev) => ({
      ...prev,
      isExporting: false,
      exportProgress: 0,
      exportCancelled: false,
    }));
  }, []);

  const setAssemblyApiKey = useCallback((key: string) => {
    saveToLocalStorage("ai-clipper-assembly-key", key);
    setState((prev) => ({ ...prev, assemblyApiKey: key }));
  }, []);

  const setOpenaiApiKey = useCallback((key: string) => {
    saveToLocalStorage("ai-clipper-openai-key", key);
    setState((prev) => ({ ...prev, openaiApiKey: key }));
  }, []);

  // Undo
  const undo = useCallback(() => {
    if (undoStackRef.current.length === 0) return;
    const snapshot = undoStackRef.current.pop()!;
    setState((prev) => {
      redoStackRef.current.push(createSnapshot(prev));
      return applySnapshot(prev, snapshot);
    });
  }, []);

  // Redo
  const redo = useCallback(() => {
    if (redoStackRef.current.length === 0) return;
    const snapshot = redoStackRef.current.pop()!;
    setState((prev) => {
      undoStackRef.current.push(createSnapshot(prev));
      return applySnapshot(prev, snapshot);
    });
  }, []);

  const canUndo = undoStackRef.current.length > 0;
  const canRedo = redoStackRef.current.length > 0;

  return {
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
    reorderClips,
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
  };
}
