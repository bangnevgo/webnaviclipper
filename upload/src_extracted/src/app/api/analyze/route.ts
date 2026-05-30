import { NextRequest, NextResponse } from "next/server";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || "openrouter/owl-alpha";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export async function POST(req: NextRequest) {
  try {
    if (!OPENROUTER_API_KEY) {
      return NextResponse.json(
        { error: "OpenRouter API key not configured" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const {
      sentences,
      strategy,
      duration,
      userPrompt,
      chapters,
      summary,
      sentiments,
      entities,
      keyPhrases,
    } = body;

    if (!sentences || !Array.isArray(sentences) || sentences.length === 0) {
      return NextResponse.json(
        { error: "No transcription sentences provided" },
        { status: 400 }
      );
    }

    // Format transcription for the prompt
    const transcriptionText = sentences
      .map(
        (s: { text: string; start: number; end: number }) =>
          `[${fmt(s.start)} → ${fmt(s.end)}] ${s.text}`
      )
      .join("\n");

    // Build optional context sections from AssemblyAI extra features
    let extraContext = "";

    if (chapters && chapters.length > 0) {
      extraContext += "\n\nVIDEO CHAPTERS:\n";
      for (const ch of chapters) {
        extraContext +=
          `[${fmt(ch.start || 0)}] ${ch.gist || ch.headline || "Chapter"}\n`;
      }
    }

    if (summary) {
      extraContext += `\n\nVIDEO SUMMARY:\n${summary}\n`;
    }

    if (sentiments && sentiments.length > 0) {
      extraContext += "\n\nSENTIMENT TIMELINE:\n";
      for (const s of sentiments.slice(0, 10)) {
        extraContext +=
          `[${fmt(s.start || 0)}] ${s.sentiment || s.label || ""}: ${s.text || ""}\n`;
      }
    }

    if (keyPhrases && keyPhrases.length > 0) {
      extraContext += `\n\nKEY PHRASES: ${keyPhrases.join(", ")}\n`;
    }

    if (entities && entities.length > 0) {
      const entitySummary = entities
        .slice(0, 15)
        .map((e: { text?: string; entity_type?: string }) =>
          e.text && e.entity_type ? `${e.text} (${e.entity_type})` : null
        )
        .filter(Boolean)
        .join(", ");
      if (entitySummary) {
        extraContext += `\n\nENTITIES: ${entitySummary}\n`;
      }
    }

    let systemPrompt = `You are an expert AI Video Clipper Agent. Analyze the video transcription and identify the best clips for social media.

STRATEGY: ${strategy || "viral"}
VIDEO DURATION: ${duration || 0} seconds

TRANSCRIPTION (with timestamps):
${transcriptionText}${extraContext}

Your task:
1. Identify 3-6 best clip segments from the transcription
2. Each clip should be 10-60 seconds long (prefer 15-30s for social media)
3. Score each clip's viral potential (0-100)
4. Categorize as "viral" (fast retention, humor, punchline, emotion) or "deep" (educational, philosophical, high-value)
5. Generate catchy, short subtitles matching the actual spoken content
6. Provide diagnostic metrics

Respond ONLY with valid JSON (no markdown outside JSON):
{
  "clips": [
    {
      "title": "catchy title",
      "start": <seconds>,
      "end": <seconds>,
      "score": <0-100>,
      "category": "viral" or "deep",
      "justification": "why this clip works",
      "diagnostics": {
        "hook": <0-100>,
        "pacing": <0-100>,
        "relevance": <0-100>,
        "takeaway": "key message"
      },
      "subtitles": [
        { "text": "short text", "start": <s>, "end": <s> }
      ]
    }
  ]
}

Rules:
- Clips must come from actual content in the transcription
- Use realistic timestamps from the transcription
- Subtitles must match actual spoken words
- Strong hook in first 3 seconds preferred
- For "viral": humor, surprises, emotional peaks, controversy
- For "deep": insights, lessons, quotable moments, expertise
- For "custom": follow user instructions precisely`;

    if (strategy === "custom" && userPrompt) {
      systemPrompt += `\n\nCUSTOM USER INSTRUCTIONS:\n${userPrompt}`;
    }

    const messages = [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content:
          strategy === "custom" && userPrompt
            ? `Analyze following custom instructions: "${userPrompt}". Return JSON.`
            : `Analyze with "${strategy}" strategy. Return JSON.`,
      },
    ];

    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "AI Video Clipper",
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("OpenRouter error:", response.status, errText);
      return NextResponse.json(
        { error: `OpenRouter API error: ${response.status}` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "";

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      console.error("No JSON in AI response:", content);
      return NextResponse.json(
        { error: "AI response did not contain valid JSON", raw: content },
        { status: 502 }
      );
    }

    try {
      const parsed = JSON.parse(jsonMatch[0]);
      return NextResponse.json({ success: true, data: parsed });
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      return NextResponse.json(
        { error: "Failed to parse AI response", raw: content },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Analyze error:", error);
    return NextResponse.json(
      { error: `Analysis failed: ${error instanceof Error ? error.message : "Unknown"}` },
      { status: 500 }
    );
  }
}

function fmt(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
