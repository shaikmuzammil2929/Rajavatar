import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const AWS_REGION = process.env.AWS_REGION || "ap-south-2";
const AWS_S3_BUCKET = process.env.AWS_S3_BUCKET || "rajavatar-erp-uploads-2026";

export function isS3Configured(): boolean {
  return Boolean(
    process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      AWS_S3_BUCKET
  );
}

function getS3Client(): S3Client {
  return new S3Client({
    region: AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
    },
  });
}

export function sanitizeFileName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-");
}

export async function uploadBufferToS3(params: {
  buffer: Buffer;
  contentType: string;
  folder: string;
  originalName: string;
}): Promise<{ key: string; url: string }> {
  const safeFolder = params.folder.replace(/[^a-z0-9/_-]+/gi, "").replace(/^\/+|\/+$/g, "") || "uploads";
  const safeName = sanitizeFileName(params.originalName || "file");
  const uniquePrefix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const key = `${safeFolder}/${uniquePrefix}-${safeName}`;

  const client = getS3Client();
  await client.send(
    new PutObjectCommand({
      Bucket: AWS_S3_BUCKET,
      Key: key,
      Body: params.buffer,
      ContentType: params.contentType || "application/octet-stream",
    })
  );

  const baseUrl =
    process.env.NEXT_PUBLIC_S3_PUBLIC_BASE_URL ||
    `https://${AWS_S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com`;

  return {
    key,
    url: `${baseUrl.replace(/\/+$/, "")}/${key}`,
  };
}
