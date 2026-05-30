"use client";

import { useCallback } from "react";
import { motion } from "framer-motion";
import {
  Download,
  CheckCircle2,
  Loader2,
  Circle,
  FileVideo,
  FileText,
  Code,
  XCircle,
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
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import type { ClipData } from "@/lib/ai-clipper/data";
import { formatSrtTime } from "@/lib/ai-clipper/utils";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isExporting: boolean;
  exportProgress: number;
  clip: ClipData | null;
  onReset: () => void;
  onCancel: () => void;
}

const EXPORT_STEPS = [
  { label: "Memproses reframing 9:16", icon: FileVideo },
  { label: "Menambahkan subtitle & watermark", icon: FileText },
  { label: "Encoding video pendek", icon: Code },
  { label: "Membuat file SRT & XML", icon: FileText },
];

function generateSrtContent(clip: ClipData): string {
  return clip.subtitles
    .map((sub, i) => {
      const index = i + 1;
      const start = formatSrtTime(sub.start);
      const end = formatSrtTime(sub.end);
      return `${index}\n${start} --> ${end}\n${sub.text}\n`;
    })
    .join("\n");
}

function generateXmlContent(clip: ClipData): string {
  const xmlLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<timeline>',
    '  <clip>',
    `    <title>${clip.title}</title>`,
    `    <start>${clip.start.toFixed(3)}</start>`,
    `    <end>${clip.end.toFixed(3)}</end>`,
    `    <score>${clip.score}</score>`,
    `    <category>${clip.category}</category>`,
    '    <subtitles>',
    ...clip.subtitles.map(
      (sub) =>
        `      <subtitle start="${sub.start.toFixed(3)}" end="${sub.end.toFixed(3)}">${sub.text}</subtitle>`
    ),
    '    </subtitles>',
    '  </clip>',
    '</timeline>',
  ];
  return xmlLines.join("\n");
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function ExportDialog({
  open,
  onOpenChange,
  isExporting,
  exportProgress,
  clip,
  onReset,
  onCancel,
}: ExportDialogProps) {
  const isComplete = exportProgress >= 100;

  const getStepStatus = (index: number): "pending" | "running" | "completed" => {
    if (isComplete) return "completed";
    const stepProgress = (index + 1) / EXPORT_STEPS.length * 100;
    if (exportProgress >= stepProgress) return "completed";
    if (exportProgress >= stepProgress - 25) return "running";
    return "pending";
  };

  const handleClose = () => {
    onOpenChange(false);
    if (isComplete) {
      onReset();
    }
  };

  const handleDownloadSrt = useCallback(() => {
    if (!clip) return;
    const safeName = clip.title.replace(/[^a-zA-Z0-9]/g, "_").substring(0, 30);
    downloadFile(generateSrtContent(clip), `${safeName}.srt`, "text/srt");
  }, [clip]);

  const handleDownloadXml = useCallback(() => {
    if (!clip) return;
    const safeName = clip.title.replace(/[^a-zA-Z0-9]/g, "_").substring(0, 30);
    downloadFile(generateXmlContent(clip), `${safeName}.xml`, "application/xml");
  }, [clip]);

  const handleDownloadMp4 = useCallback(() => {
    // MP4 download — since we can't actually re-encode video in the browser,
    // we provide the source video URL as a download link
    if (!clip) return;
    // In a real implementation, this would trigger a server-side export
    const safeName = clip.title.replace(/[^a-zA-Z0-9]/g, "_").substring(0, 30);
    const a = document.createElement("a");
    a.href = window.location.href; // Placeholder — would be actual processed video URL
    a.download = `${safeName}.mp4`;
    // Show a notification that server-side processing is needed
    alert("Export MP4 memerlukan proses server. File SRT dan XML tersedia untuk diunduh.");
  }, [clip]);

  // Estimate remaining time
  const elapsed = isExporting && !isComplete ? (exportProgress / 100) * 6 : 0;
  const remaining = isExporting && !isComplete ? Math.max(0, 6 - elapsed) : 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-md bg-card border-border/50"
        showCloseButton={!isExporting || isComplete}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Download className="w-5 h-5 text-violet-400" />
            {isComplete ? "Ekspor Selesai!" : "Mengekspor Video..."}
          </DialogTitle>
          <DialogDescription>
            {isComplete
              ? "Video pendek Anda siap diunduh"
              : "Mohon tunggu, agen AI sedang memproses klip Anda"}
          </DialogDescription>
        </DialogHeader>

        {!isComplete ? (
          <div className="space-y-6">
            {/* Double spinner */}
            <div className="flex items-center justify-center py-4">
              <div className="relative w-24 h-24">
                {/* Outer spinner */}
                <div className="absolute inset-0 rounded-full border-4 border-violet-500/20 spin-slow">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-3 h-3 rounded-full bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                </div>
                {/* Inner spinner */}
                <div className="absolute inset-3 rounded-full border-4 border-cyan-500/20 spin-slow-reverse">
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1 w-2.5 h-2.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
                </div>
                {/* Percentage */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold font-mono text-foreground">
                    {Math.round(exportProgress)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Progress bar */}
            <Progress value={exportProgress} className="h-2" />

            {/* Remaining time estimate */}
            {remaining > 0 && (
              <p className="text-center text-xs text-muted-foreground/60">
                Estimasi tersisa: ~{Math.ceil(remaining)}s
              </p>
            )}

            {/* Steps checklist */}
            <div className="space-y-2.5">
              {EXPORT_STEPS.map((step, index) => {
                const status = getStepStatus(index);
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    {status === "completed" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : status === "running" ? (
                      <Loader2 className="w-4 h-4 text-violet-400 animate-spin shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-muted-foreground/30 shrink-0" />
                    )}
                    <span
                      className={`text-xs ${
                        status === "completed"
                          ? "text-emerald-400"
                          : status === "running"
                          ? "text-violet-400"
                          : "text-muted-foreground/50"
                      }`}
                    >
                      {step.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {/* Cancel button */}
            <div className="flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={onCancel}
                className="text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <XCircle className="w-3.5 h-3.5 mr-1" />
                Batalkan Ekspor
              </Button>
            </div>
          </div>
        ) : (
          /* Success card */
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <Card className="p-6 border-emerald-500/30 bg-emerald-500/5 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <h3 className="font-semibold text-emerald-300">
                  Video Berhasil Diekspor!
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Klip video pendek Anda telah siap dalam format 9:16
                </p>
              </div>

              {/* Download buttons */}
              <div className="flex flex-col gap-2">
                <Button
                  className="w-full bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white"
                  size="sm"
                  onClick={handleDownloadMp4}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Unduh MP4
                </Button>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-border text-xs"
                    onClick={handleDownloadSrt}
                  >
                    <FileText className="w-3 h-3 mr-1" />
                    SRT
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-border text-xs"
                    onClick={handleDownloadXml}
                  >
                    <Code className="w-3 h-3 mr-1" />
                    XML
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {isComplete && (
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={handleClose}>
              Tutup
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
