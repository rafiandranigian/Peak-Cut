import "server-only";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const r2 = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

const BUCKET = process.env.R2_BUCKET_NAME ?? "peakcut-media";

/** Generates a presigned URL the browser can PUT directly to, so large video
 * uploads never pass through the Next.js server. */
export async function getUploadUrl(key: string, contentType: string, expiresInSeconds = 3600) {
  const command = new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType });
  return getSignedUrl(r2, command, { expiresIn: expiresInSeconds });
}

export async function getDownloadUrl(key: string, expiresInSeconds = 3600) {
  const command = new GetObjectCommand({ Bucket: BUCKET, Key: key });
  return getSignedUrl(r2, command, { expiresIn: expiresInSeconds });
}

export function publicUrlFor(key: string) {
  const base = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");
  return `${base}/${key}`;
}

export function sourceKey(userId: string, projectId: string, fileName: string) {
  return `sources/${userId}/${projectId}/${fileName}`;
}

export function clipKey(userId: string, projectId: string, clipId: string) {
  return `clips/${userId}/${projectId}/${clipId}.mp4`;
}
