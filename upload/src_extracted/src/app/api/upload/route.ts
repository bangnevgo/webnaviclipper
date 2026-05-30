import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { dirname, join } from "path";
import { existsSync } from "fs";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./uploads";
const MAX_SIZE = parseInt(process.env.MAX_UPLOAD_SIZE || "524288000", 10);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("video/")) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}. Only video files are accepted.` },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: `File too large. Max size is ${(MAX_SIZE / (1024 * 1024)).toFixed(0)}MB` },
        { status: 413 }
      );
    }

    const uploadPath = join(process.cwd(), UPLOAD_DIR);
    if (!existsSync(uploadPath)) {
      await mkdir(uploadPath, { recursive: true });
    }

    const ext = file.name.split(".").pop() || "mp4";
    const timestamp = Date.now();
    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/\.[^.]+$/, "");
    const filename = `${safeName}_${timestamp}.${ext}`;
    const filepath = join(uploadPath, filename);

    const bytes = await file.arrayBuffer();
    await writeFile(filepath, Buffer.from(bytes));

    const fileUrl = `/uploads/${filename}`;
    const videoDuration = parseFloat(
      formData.get("duration") as string || "0"
    );

    return NextResponse.json({
      success: true,
      filename,
      fileUrl,
      filePath: filepath,
      size: file.size,
      duration: videoDuration || null,
      type: file.type,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}

