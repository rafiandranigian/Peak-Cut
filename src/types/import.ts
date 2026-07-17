export type PlatformId =
  | "youtube"
  | "twitch"
  | "tiktok"
  | "instagram"
  | "facebook"
  | "facebook_live"
  | "twitter"
  | "kick"
  | "rumble"
  | "vimeo"
  | "dailymotion"
  | "reddit"
  | "streamable"
  | "snapchat"
  | "linkedin"
  | "pinterest"
  | "threads"
  | "discord"
  | "telegram"
  | "google_drive"
  | "dropbox"
  | "onedrive"
  | "loom"
  | "wistia"
  | "brightcove"
  | "jwplayer"
  | "bilibili"
  | "odysee"
  | "peertube"
  | "direct_file"
  | "hls";

/**
 * How Peakcut is actually able to bring a video in from this platform,
 * given each platform's terms of service and available official APIs.
 * This drives what the import UI shows/allows per platform.
 */
export type ImportCapability =
  /** Full metadata + file retrieval via an official, documented API (with the user's own OAuth token or API key where required). */
  | "api_full"
  /** Public metadata (title, thumbnail, duration, author) via oEmbed or a public API; the file itself must be provided by the
   *  rights holder (a direct/CDN link, an authenticated export, or a platform "download my content" tool) since the platform
   *  does not offer third-party file retrieval. */
  | "metadata_only"
  /** Direct file/stream URL supplied by the user; no platform-specific handshake needed. */
  | "direct"
  /** Not wired yet — shown in the UI as "Coming soon" rather than silently failing. */
  | "unsupported";

export interface PlatformDefinition {
  id: PlatformId;
  label: string;
  domains: string[];
  capability: ImportCapability;
  /** Short, honest note shown in the UI explaining the capability, e.g. "Requires a connected account". */
  note: string;
  colorFrom: string;
  colorTo: string;
}

export type ImportStage =
  | "queued"
  | "fetching_metadata"
  | "downloading"
  | "transcoding"
  | "hashing"
  | "complete"
  | "duplicate"
  | "failed"
  | "needs_auth";

export interface ImportJob {
  id: string;
  sourceUrl: string;
  platform: PlatformId;
  stage: ImportStage;
  progress: number; // 0-100
  title?: string;
  creator?: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  resolution?: string;
  fps?: number;
  audioTrackCount?: number;
  fileSizeBytes?: number;
  contentHash?: string;
  error?: string;
  createdAt: string;
  /** Present when stage === "duplicate": id of the existing project with matching content hash. */
  duplicateOfProjectId?: string;
}
