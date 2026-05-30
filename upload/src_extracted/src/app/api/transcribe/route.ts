import { NextRequest, NextResponse } from "next/server";
import { readFile, unlink, stat } from "fs/promises";
import { join, isAbsolute } from "path";
import { spawn } from "child_process";
import { tmpdir } from "os";

const ASSEMBLYAI_API_KEY = process.env.ASSEMBLYAI_API_KEY;
const ASSEMBLYAI_UPLOAD_URL = "https://api.assemblyai.com/v2/upload";
const ASSEMBLYAI_TRANSCRIPT_URL = "https://api.assemblyai.com/v2/transcript";

/**
 * Extract audio from video using FFmpeg → returns path to temp audio file
 */
function extractAudio(inputPath: string): Promise<string> {
  const outputPath = join(tmpdir(), `audio_${Date.now()}.mp3`);
  console.log(`[FFmpeg] Extracting audio from ${inputPath}...`);
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", [
      "-i", inputPath,
      "-vn",
      "-acodec", "libmp3lame",
      "-ab", "128k",
      "-ac", "1",
      "-y",
      outputPath,
    ]);
    let stderr = "";
    proc.stderr.on("data", (d) => { stderr += d.toString(); });
    proc.on("close", async (code) => {
      if (code !== 0) {
        reject(new Error(`FFmpeg exit ${code}: ${stderr.slice(-200)}`));
        return;
      }
      try {
        const s = await stat(outputPath);
        console.log(`[FFmpeg] Audio extracted: ${(s.size / 1024 / 1024).toFixed(1)}MB`);
        resolve(outputPath);
      } catch (e) {
        reject(e);
      }
    });
    proc.on("error", (e) => reject(new Error(`FFmpeg spawn error: ${e.message}`)));
  });
}

export async function POST(req: NextRequest) {
  try {
    if (!ASSEMBLYAI_API_KEY) {
      return NextResponse.json({ error: "AssemblyAI API key not configured" }, { status: 500 });
    }

    const body = await req.json();
    const { filePath, videoUrl } = body;

    let audioUrl: string | null = null;
    let tempAudioPath: string | null = null;

    try {
      // Mode 1: Direct URL — AssemblyAI fetches it
      if (videoUrl) {
        audioUrl = videoUrl;
        console.log("[Transcribe] Direct URL:", videoUrl.substring(0, 100));
      }
      // Mode 2: Local file — extract audio, then upload
      else if (filePath) {
        const fullPath = isAbsolute(filePath) ? filePath : join(process.cwd(), filePath);

        let fileStat;
        try {
          fileStat = await stat(fullPath);
        } catch {
          return NextResponse.json({ error: "File not found: " + fullPath }, { status: 404 });
        }

        const videoSizeMB = fileStat.size / 1024 / 1024;
        console.log(`[Transcribe] Video: ${videoSizeMB.toFixed(1)}MB → extracting audio...`);

        // Extract audio to small MP3
        tempAudioPath = await extractAudio(fullPath);
        const audioStat = await stat(tempAudioPath);
        const audioSizeMB = audioStat.size / 1024 / 1024;
        console.log(`[Transcribe] Uploading ${audioSizeMB.toFixed(1)}MB audio to AssemblyAI...`);

        // Upload audio buffer (small file, fast upload)
        const audioBuffer = await readFile(tempAudioPath);
        console.log(`[Transcribe] read file OK (${audioBuffer.length} bytes), starting fetch...`);
        let uploadRes: Response;
        try {
          uploadRes = await fetch(ASSEMBLYAI_UPLOAD_URL, {
            method: "POST",
            headers: {
              Authorization: ASSEMBLYAI_API_KEY,
              "Content-Type": "application/octet-stream",
              "Content-Length": String(audioBuffer.length),
            },
            body: audioBuffer,
          });
        } catch (fetchErr) {
          console.error("[Transcribe] fetch() failed:", fetchErr);
          throw new Error(`AssemblyAI fetch failed: ${fetchErr instanceof Error ? fetchErr.message : String(fetchErr)}`);
        }

        if (!uploadRes.ok) {
          const errText = await uploadRes.text();
          console.error("[Transcribe] Upload error:", uploadRes.status, errText);
          return NextResponse.json({ error: `Upload failed: ${errText}` }, { status: 502 });
        }

        const uploadData = await uploadRes.json();
        audioUrl = uploadData.upload_url;
        if (!audioUrl) {
          return NextResponse.json({ error: "No upload URL from AssemblyAI" }, { status: 502 });
        }
        console.log("[Transcribe] Upload OK");
      } else {
        return NextResponse.json({ error: "filePath or videoUrl required" }, { status: 400 });
      }

      // Create transcription job
      console.log("[Transcribe] Creating job...");
      const jobRes = await fetch(ASSEMBLYAI_TRANSCRIPT_URL, {
        method: "POST",
        headers: { Authorization: ASSEMBLYAI_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          audio_url: audioUrl,
          speech_models: ["universal-3-pro"],
        }),
      });

      if (!jobRes.ok) {
        const errText = await jobRes.text();
        return NextResponse.json({ error: `Job creation failed: ${errText}` }, { status: 502 });
      }

      const jobData = await jobRes.json();
      if (!jobData.id) {
        return NextResponse.json({ error: "No transcript ID" }, { status: 502 });
      }

      console.log(`[Transcribe] Job ${jobData.id} — polling (${jobData.status})...`);
      const result = await pollTranscript(jobData.id);

      console.log("[Transcribe] Done! Status:", result.status, "Sentences:", (result.sentences || []).length, "Keys:", Object.keys(result).join(","));

      // Extend transcription with sentiment/chapters via separate LeMUR call
      // (only supported with certain models — skip if not available)

      // Build sentences from words (AssemblyAI universal-3-pro returns words, not sentences)
      const rawWords = result.words || [];
      const builtSentences = buildSentencesFromWords(rawWords);

      console.log(`[Transcribe] Built ${builtSentences.length} sentences from ${rawWords.length} words`);

      return NextResponse.json({
        success: true,
        transcriptId: jobData.id,
        text: result.text || "",
        sentences: builtSentences,
        words: rawWords,
        duration: result.audio_duration || result.duration || 0,
        language: result.language_code || "unknown",
      });
    } finally {
      // Clean up temp audio
      if (tempAudioPath) {
        try { await unlink(tempAudioPath); } catch { /* ignore */ }
      }
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Unknown";
    console.error("[Transcribe] Error:", msg);
    return NextResponse.json({ error: `Transcription failed: ${msg}` }, { status: 500 });
  }
}

async function pollTranscript(id: string, max = 180, interval = 5000): Promise<Record<string, unknown>> {
  for (let i = 0; i < max; i++) {
    await new Promise((r) => setTimeout(r, interval));
    const res = await fetch(`${ASSEMBLYAI_TRANSCRIPT_URL}/${id}`, {
      headers: { Authorization: ASSEMBLYAI_API_KEY! },
    });
    if (!res.ok) continue;
    const data = await res.json();
    if (data.status === "completed") return data;
    if (data.status === "error") throw new Error(`AssemblyAI: ${data.error}`);
    if (i % 6 === 0) console.log(`[Transcribe] ${data.status} (${i + 1}/${max})`);
  }
  throw new Error("Timed out after " + (max * interval) / 1000 + "s");
}

/**
 * Group words into sentence-like chunks based on punctuation and pauses.
 * AssemblyAI universal-3-pro returns words[], not sentences[].
 */
function buildSentencesFromWords(
  words: Array<{ text: string; start: number; end: number }>
): Array<{ text: string; start: number; end: number }> {
  if (words.length === 0) return [];

  const sentences: Array<{ text: string; start: number; end: number }> = [];
  let currentWords: typeof words = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    currentWords.push(w);

    // End of sentence: word ends with . ! ? or long pause to next word
    const isEndOfSentence = /[.!?]$/.test(w.text);
    const nextWord = words[i + 1];
    const hasLongPause = nextWord && (nextWord.start - w.end) > 1.5; // >1.5s gap
    const maxWordsReached = currentWords.length >= 15; // max ~15 words per sentence

    if (isEndOfSentence || hasLongPause || maxWordsReached || i === words.length - 1) {
      const text = currentWords.map((cw) => cw.text).join(" ");
      if (text.trim().length > 0) {
        sentences.push({
          text,
          start: currentWords[0].start / 1000, // ms → s
          end: currentWords[currentWords.length - 1].end / 1000,
        });
      }
      currentWords = [];
    }
  }

  return sentences;
}
