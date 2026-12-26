import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isS3Configured, uploadBufferToS3 } from "@/lib/s3";

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({
    configured: isS3Configured(),
    bucket: process.env.AWS_S3_BUCKET || "rajavatar-erp-uploads-2026",
    region: process.env.AWS_REGION || "ap-south-2",
  });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isS3Configured()) {
    return NextResponse.json(
      { error: "AWS S3 is not configured on the server." },
      { status: 500 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "uploads");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File size exceeds 10 MB limit." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadBufferToS3({
      buffer,
      contentType: file.type || "application/octet-stream",
      folder,
      originalName: file.name,
    });

    return NextResponse.json({
      url: uploaded.url,
      key: uploaded.key,
      fileName: file.name,
      size: file.size,
      contentType: file.type,
    });
  } catch (err: any) {
    console.error("S3 upload error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to upload file to AWS S3." },
      { status: 500 }
    );
  }
}
