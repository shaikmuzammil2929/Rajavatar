export interface S3UploadResult {
  url: string;
  key: string;
  fileName: string;
  size: number;
  contentType: string;
}

/**
 * Uploads a browser File directly to AWS S3 via /api/upload.
 * Throws an Error with a user-friendly message if the upload fails.
 */
export async function uploadFileToS3(
  file: File,
  folder = "uploads"
): Promise<S3UploadResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch("/api/upload", {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || "Failed to upload file to AWS S3.");
  }
  return data as S3UploadResult;
}
