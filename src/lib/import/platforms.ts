import type { PlatformDefinition, PlatformId } from "@/types/import";

/**
 * Registry of every platform Peakcut can recognize a URL from. `capability`
 * is deliberately conservative: most platforms in this list do not offer a
 * public, third-party "download this video" API, so we only claim `api_full`
 * where an official API genuinely supports it (the user's own cloud storage,
 * and platforms built for creator asset export). Everything else degrades
 * gracefully to metadata preview or a direct-link fallback instead of
 * pretending to bypass a platform's protections.
 */
export const PLATFORMS: PlatformDefinition[] = [
  { id: "youtube", label: "YouTube", domains: ["youtube.com", "youtu.be"], capability: "metadata_only", note: "Preview via oEmbed. Import the file via YouTube's official export or a direct link.", colorFrom: "#ff0000", colorTo: "#ff5f5f" },
  { id: "twitch", label: "Twitch", domains: ["twitch.tv"], capability: "metadata_only", note: "Connect your Twitch account to pull VODs you own via the Twitch API.", colorFrom: "#9146ff", colorTo: "#b98bff" },
  { id: "tiktok", label: "TikTok", domains: ["tiktok.com"], capability: "metadata_only", note: "Preview via oEmbed. Use TikTok's Content Posting/Download API for owned content.", colorFrom: "#010101", colorTo: "#25f4ee" },
  { id: "instagram", label: "Instagram", domains: ["instagram.com"], capability: "metadata_only", note: "Connect via the Instagram Graph API to import content from your own account.", colorFrom: "#f58529", colorTo: "#dd2a7b" },
  { id: "facebook", label: "Facebook", domains: ["facebook.com", "fb.watch"], capability: "metadata_only", note: "Connect via the Facebook Graph API to import content from Pages you manage.", colorFrom: "#1877f2", colorTo: "#4d9bff" },
  { id: "facebook_live", label: "Facebook Live", domains: ["facebook.com/live"], capability: "metadata_only", note: "Import a completed Live VOD via the Graph API once it's saved to your Page.", colorFrom: "#1877f2", colorTo: "#ff5f5f" },
  { id: "twitter", label: "X (Twitter)", domains: ["twitter.com", "x.com"], capability: "metadata_only", note: "Preview via oEmbed. Full video access requires the X API v2 media endpoints.", colorFrom: "#000000", colorTo: "#3d3d3d" },
  { id: "kick", label: "Kick", domains: ["kick.com"], capability: "unsupported", note: "No public creator API yet — use a direct clip link once Kick publishes one.", colorFrom: "#53fc18", colorTo: "#2bd400" },
  { id: "rumble", label: "Rumble", domains: ["rumble.com"], capability: "metadata_only", note: "Preview via oEmbed.", colorFrom: "#85c742", colorTo: "#4e9e1f" },
  { id: "vimeo", label: "Vimeo", domains: ["vimeo.com"], capability: "api_full", note: "Full import via the Vimeo API with your connected account.", colorFrom: "#1ab7ea", colorTo: "#0a8fc2" },
  { id: "dailymotion", label: "Dailymotion", domains: ["dailymotion.com"], capability: "metadata_only", note: "Preview via oEmbed.", colorFrom: "#0f0f0f", colorTo: "#3d3d3d" },
  { id: "reddit", label: "Reddit", domains: ["reddit.com"], capability: "metadata_only", note: "Preview via Reddit's public API for posts with attached video.", colorFrom: "#ff4500", colorTo: "#ff8a5c" },
  { id: "streamable", label: "Streamable", domains: ["streamable.com"], capability: "api_full", note: "Streamable's API serves a direct file URL for public clips.", colorFrom: "#0f9df7", colorTo: "#0a6fb0" },
  { id: "snapchat", label: "Snapchat Spotlight", domains: ["snapchat.com"], capability: "unsupported", note: "No public creator export API yet.", colorFrom: "#fffc00", colorTo: "#e6e300" },
  { id: "linkedin", label: "LinkedIn", domains: ["linkedin.com"], capability: "metadata_only", note: "Connect via the LinkedIn Marketing API to import your own posts' video.", colorFrom: "#0a66c2", colorTo: "#4d94d9" },
  { id: "pinterest", label: "Pinterest", domains: ["pinterest.com"], capability: "metadata_only", note: "Preview via the Pinterest API for Pins you own.", colorFrom: "#e60023", colorTo: "#ff5c72" },
  { id: "threads", label: "Threads", domains: ["threads.net"], capability: "metadata_only", note: "Import via the Threads API for your own posts.", colorFrom: "#000000", colorTo: "#3d3d3d" },
  { id: "discord", label: "Discord CDN", domains: ["cdn.discordapp.com", "media.discordapp.net"], capability: "direct", note: "Discord CDN links are direct file URLs — import immediately.", colorFrom: "#5865f2", colorTo: "#8e98ff" },
  { id: "telegram", label: "Telegram", domains: ["t.me"], capability: "metadata_only", note: "Public channel videos via the Telegram Bot API.", colorFrom: "#26a5e4", colorTo: "#6dc7f0" },
  { id: "google_drive", label: "Google Drive", domains: ["drive.google.com"], capability: "api_full", note: "Full import via the Google Drive API with your connected account.", colorFrom: "#4285f4", colorTo: "#34a853" },
  { id: "dropbox", label: "Dropbox", domains: ["dropbox.com"], capability: "api_full", note: "Full import via the Dropbox API with your connected account.", colorFrom: "#0061ff", colorTo: "#4d94ff" },
  { id: "onedrive", label: "OneDrive", domains: ["onedrive.live.com", "1drv.ms"], capability: "api_full", note: "Full import via the Microsoft Graph API with your connected account.", colorFrom: "#0078d4", colorTo: "#50a8e8" },
  { id: "loom", label: "Loom", domains: ["loom.com"], capability: "api_full", note: "Full import via the Loom API for videos you own.", colorFrom: "#625df5", colorTo: "#9b97ff" },
  { id: "wistia", label: "Wistia", domains: ["wistia.com", "wi.st"], capability: "api_full", note: "Full import via the Wistia Data API with your account token.", colorFrom: "#54bd95", colorTo: "#2e8f6c" },
  { id: "brightcove", label: "Brightcove", domains: ["brightcove.com", "players.brightcove.net"], capability: "api_full", note: "Full import via the Brightcove CMS API with your account credentials.", colorFrom: "#e64c3c", colorTo: "#ff7a6b" },
  { id: "jwplayer", label: "JW Player", domains: ["jwplatform.com", "jwplayer.com"], capability: "api_full", note: "Full import via the JW Platform Management API.", colorFrom: "#1a1a1a", colorTo: "#4a4a4a" },
  { id: "bilibili", label: "Bilibili", domains: ["bilibili.com"], capability: "metadata_only", note: "Preview via Bilibili's public API.", colorFrom: "#fb7299", colorTo: "#ff9fc0" },
  { id: "odysee", label: "Odysee", domains: ["odysee.com"], capability: "api_full", note: "Odysee/LBRY content is served over an open protocol with direct file URLs.", colorFrom: "#f14039", colorTo: "#ff7a6b" },
  { id: "peertube", label: "PeerTube", domains: ["peertube"], capability: "api_full", note: "Any PeerTube instance exposes an open REST API with direct file URLs.", colorFrom: "#f1680d", colorTo: "#ff9a4d" },
  { id: "direct_file", label: "Direct file (MP4/MOV/WEBM)", domains: [], capability: "direct", note: "Any direct link ending in a video file extension.", colorFrom: "#6b7280", colorTo: "#9ca3af" },
  { id: "hls", label: "M3U8 / HLS stream", domains: [], capability: "direct", note: "Live or VOD HLS manifest URLs.", colorFrom: "#6b7280", colorTo: "#9ca3af" },
];

const VIDEO_EXT_RE = /\.(mp4|mov|webm|m4v)(\?.*)?$/i;
const HLS_RE = /\.m3u8(\?.*)?$/i;

export function detectPlatform(url: string): PlatformDefinition | null {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }

  if (HLS_RE.test(parsed.pathname)) return PLATFORMS.find((p) => p.id === "hls")!;
  if (VIDEO_EXT_RE.test(parsed.pathname)) return PLATFORMS.find((p) => p.id === "direct_file")!;

  const host = parsed.hostname.replace(/^www\./, "");
  return (
    PLATFORMS.find((p) => p.domains.some((d) => host === d || host.endsWith(`.${d}`) || host.includes(d))) ?? null
  );
}

export function isSupportedUrl(url: string): boolean {
  return detectPlatform(url) !== null;
}
