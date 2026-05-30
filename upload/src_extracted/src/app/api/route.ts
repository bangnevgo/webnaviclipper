import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    version: "4.0",
    endpoints: [
      "POST /api/upload — Upload video file (multipart/form-data)",
      "POST /api/transcribe — Transcribe video via AssemblyAI",
      "POST /api/analyze — Analyze transcription via OpenRouter AI",
    ],
  });
}
