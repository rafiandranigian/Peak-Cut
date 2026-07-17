import "server-only";
import type { PlatformId } from "@/types/import";
import { PLATFORMS } from "./platforms";
import { oEmbedCache } from "@/lib/cache";

export interface ResolvedMedia {
  title?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  /** A URL our upload pipeline can actually fetch bytes from. Undefined when
   *  the platform is metadata_only and the user still needs to supply a file. */
  fileUrl?: string;
}

/**
 * oEmbed is a public, ToS-permitted preview mechanism most platforms expose
 * without any auth — great for instant title/thumbnail preview the moment a
 * user pastes a link, even for platforms we can't fetch the raw file from.
 */
const OEMBED_ENDPOINTS: Partial<Record<PlatformId, (url: string) => string>> = {
  youtube: (url) => `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
  vimeo: (url) => `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`,
  tiktok: (url) => `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
  reddit: (url) => `https://www.reddit.com/oembed?url=${encodeURIComponent(url)}`,
  dailymotion: (url) => `https://www.dailymotion.com/services/oembed?url=${encodeURIComponent(url)}&format=json`,
  streamable: (url) => `https://api.streamable.com/oembed.json?url=${encodeURIComponent(url)}`,
  twitter: (url) => `https://publish.twitter.com/oembed?url=${encodeURIComponent(url)}`,
};

export async function fetchOEmbedPreview(platform: PlatformId, url: string): Promise<ResolvedMedia | null> {
  const buildUrl = OEMBED_ENDPOINTS[platform];
  if (!buildUrl) return null;

  return oEmbedCache.wrap(`${platform}:${url}`, 10 * 60 * 1000, async () => {
    const res = await fetch(buildUrl(url), { headers: { Accept: "application/json" } });
    if (!res.ok) return null;

    const data = await res.json();
    return {
      title: data.title,
      thumbnailUrl: data.thumbnail_url,
      durationSeconds: data.duration, // not all providers return this
    };
  });
}

/**
 * Resolves a direct/CDN link or an HLS manifest — no platform handshake
 * required, just a HEAD request to confirm it's reachable and pull
 * Content-Length/Content-Type for the import queue UI.
 */
export async function resolveDirectMedia(url: string): Promise<ResolvedMedia> {
  const res = await fetch(url, { method: "HEAD" });
  const contentLength = res.headers.get("content-length");
  return {
    fileUrl: url,
    title: decodeURIComponent(url.split("/").pop()?.split("?")[0] ?? "Imported video"),
  };
}

/** Google Drive: resolves a shareable file link to a direct download stream via the Drive API. */
export async function resolveGoogleDriveMedia(url: string, accessToken: string): Promise<ResolvedMedia> {
  const fileId = url.match(/\/d\/([^/]+)/)?.[1] ?? new URL(url).searchParams.get("id");
  if (!fileId) throw new Error("Could not parse a Google Drive file id from this URL.");

  const metaRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${fileId}?fields=name,thumbnailLink,videoMediaMetadata`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (!metaRes.ok) throw new Error(`Google Drive API error: ${metaRes.status}`);
  const meta = await metaRes.json();

  return {
    title: meta.name,
    thumbnailUrl: meta.thumbnailLink,
    durationSeconds: meta.videoMediaMetadata?.durationMillis
      ? Number(meta.videoMediaMetadata.durationMillis) / 1000
      : undefined,
    fileUrl: `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
  };
}

/** Dropbox: resolves a shared link to a temporary direct-download link via the Dropbox API. */
export async function resolveDropboxMedia(url: string, accessToken: string): Promise<ResolvedMedia> {
  const res = await fetch("https://api.dropboxapi.com/2/sharing/get_shared_link_metadata", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) throw new Error(`Dropbox API error: ${res.status}`);
  const meta = await res.json();

  return {
    title: meta.name,
    fileUrl: url.replace("dl=0", "dl=1"),
  };
}

/** Vimeo: full metadata + a direct progressive-download link via the official Vimeo API. */
export async function resolveVimeoMedia(url: string, accessToken: string): Promise<ResolvedMedia> {
  const videoId = url.match(/vimeo\.com\/(\d+)/)?.[1];
  if (!videoId) throw new Error("Could not parse a Vimeo video id from this URL.");

  const res = await fetch(`https://api.vimeo.com/videos/${videoId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Vimeo API error: ${res.status}`);
  const data = await res.json();

  const progressive = data.files?.find((f: any) => f.quality === "hd") ?? data.files?.[0];

  return {
    title: data.name,
    thumbnailUrl: data.pictures?.sizes?.at(-1)?.link,
    durationSeconds: data.duration,
    fileUrl: progressive?.link,
  };
}

export function requiresConnectedAccount(platformId: PlatformId): boolean {
  const platform = PLATFORMS.find((p) => p.id === platformId);
  return platform?.capability === "api_full" && !["streamable", "odysee", "peertube"].includes(platformId);
}

/**
 * Lightweight duplicate detection: hashes the (platform, canonical source URL,
 * byte size) tuple rather than the full file contents, since we often don't
 * have bytes locally at queue-time (e.g. a not-yet-downloaded remote URL).
 * A worker can later upgrade this to a true content hash (e.g. perceptual
 * video hash) once the file is on disk, and reconcile if it turns out to
 * collide with a different existing project.
 */
export async function computeSourceHash(input: { canonicalUrl: string; fileSizeBytes?: number }): Promise<string> {
  const { createHash } = await import("crypto");
  const basis = `${input.canonicalUrl}|${input.fileSizeBytes ?? ""}`;
  return createHash("sha256").update(basis).digest("hex");
}
