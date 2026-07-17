export type StudioStep = "upload" | "configure" | "processing" | "results";

export type CaptionStyle =
  | "bold-center"
  | "clean-minimal"
  | "karaoke-yellow"
  | "brand-kit"
  | "tiktok"
  | "instagram"
  | "youtube-shorts";

export interface TranscriptWord {
  text: string;
  start: number;
  end: number;
}

/**
 * Moment taxonomy the AI clipping engine classifies each detected highlight
 * into. This goes beyond simple audio-loudness detection — the scoring
 * pipeline (see src/lib/ai/highlight-detection.ts) reasons about transcript
 * context to assign one of these categories.
 */
export type MomentType =
  | "funny"
  | "viral"
  | "emotional"
  | "rage"
  | "clutch_play"
  | "kill"
  | "goal"
  | "touchdown"
  | "knockout"
  | "reaction"
  | "laugh"
  | "scream"
  | "crowd_reaction"
  | "meme"
  | "conversation"
  | "argument"
  | "plot_twist"
  | "surprising_moment"
  | "story_highlight"
  | "interview_highlight"
  | "podcast_highlight"
  | "educational_highlight"
  | "suspense"
  | "trending";

export const MOMENT_TYPE_LABELS: Record<MomentType, string> = {
  funny: "Funny moment",
  viral: "Viral moment",
  emotional: "Emotional moment",
  rage: "Rage moment",
  clutch_play: "Clutch play",
  kill: "Kill",
  goal: "Goal",
  touchdown: "Touchdown",
  knockout: "Knockout",
  reaction: "Reaction",
  laugh: "Laugh",
  scream: "Scream",
  crowd_reaction: "Crowd reaction",
  meme: "Meme",
  conversation: "Conversation",
  argument: "Argument",
  plot_twist: "Plot twist",
  surprising_moment: "Surprising moment",
  story_highlight: "Story highlight",
  interview_highlight: "Interview highlight",
  podcast_highlight: "Podcast highlight",
  educational_highlight: "Educational highlight",
  suspense: "Suspenseful moment",
  trending: "Trending moment",
};

export type ClipCountOption = 3 | 5 | 10 | 20;
export const CLIP_COUNT_OPTIONS: ClipCountOption[] = [3, 5, 10, 20];

export type ClipLengthOption = 15 | 30 | 45 | 60 | 90 | "custom";
export const CLIP_LENGTH_OPTIONS: { value: ClipLengthOption; label: string }[] = [
  { value: 15, label: "15 seconds" },
  { value: 30, label: "30 seconds" },
  { value: 45, label: "45 seconds" },
  { value: 60, label: "60 seconds" },
  { value: 90, label: "90 seconds" },
  { value: "custom", label: "Custom length" },
];

/** Clip count + target length chosen by the user before the AI runs (Smart AI Analysis config). */
export interface ClippingConfig {
  clipCount: ClipCountOption;
  clipLength: ClipLengthOption;
  customLengthSeconds?: number;
  /** Optional filter: only surface highlights matching these moment types. Empty = all types. */
  momentTypeFilter: MomentType[];
}

export const DEFAULT_CLIPPING_CONFIG: ClippingConfig = {
  clipCount: 5,
  clipLength: 30,
  momentTypeFilter: [],
};

/** Multi-dimensional Smart AI Analysis score breakdown for a single clip, each 0-100 (predictedViewsBucket is categorical, watch time is seconds). */
export interface ClipScoreBreakdown {
  viralScore: number;
  engagementScore: number;
  hookScore: number;
  emotionalIntensity: number;
  comedyRating: number;
  actionRating: number;
  overallQuality: number;
  /** How well-formed and satisfying the narrative arc is (setup → payoff). */
  storyScore: number;
  /** How much concrete, teachable value the clip delivers. */
  educationalScore: number;
  /** Likelihood a viewer keeps watching to the end, 0-100. */
  retentionPrediction: number;
  /** Modeled watch time in seconds out of the clip's total duration. */
  estimatedWatchTimeSeconds: number;
  /** Rough predicted-views bucket, used for the "Most Viewed Prediction" sort. */
  predictedViewsScore: number;
}

export type ClipSortOption =
  | "most_viral"
  | "most_funny"
  | "most_emotional"
  | "most_action"
  | "highest_engagement"
  | "best_story"
  | "most_educational"
  | "most_viewed_prediction";

export const CLIP_SORT_OPTIONS: { value: ClipSortOption; label: string; scoreKey: keyof ClipScoreBreakdown }[] = [
  { value: "most_viral", label: "Most Viral", scoreKey: "viralScore" },
  { value: "most_funny", label: "Most Funny", scoreKey: "comedyRating" },
  { value: "most_emotional", label: "Most Emotional", scoreKey: "emotionalIntensity" },
  { value: "most_action", label: "Most Action", scoreKey: "actionRating" },
  { value: "highest_engagement", label: "Highest Engagement", scoreKey: "engagementScore" },
  { value: "best_story", label: "Best Story", scoreKey: "storyScore" },
  { value: "most_educational", label: "Most Educational", scoreKey: "educationalScore" },
  { value: "most_viewed_prediction", label: "Most Viewed Prediction", scoreKey: "predictedViewsScore" },
];

/** A single piece of evidence the AI cited when selecting a clip — powers the "Why this clip" transparency panel. */
export interface ClipSelectionEvidence {
  timestampSeconds: number;
  quote: string;
  reason: string;
}

/** A version entry in a clip's edit history (Workspace: Version History). */
export interface ClipVersionEntry {
  id: string;
  createdAt: string;
  label: string;
  captionStyle: CaptionStyle;
  cropMode: "auto-face" | "center" | "custom";
  startSeconds: number;
  endSeconds: number;
}

/** A single applied Smart Clip Improvement, shown in the "AI Enhance" change log. */
export interface ClipEnhancement {
  id: string;
  label: string;
  description: string;
  appliedAt: string;
}

/** Auto-editing passes applied when a clip is rendered. All default to sensible on/off values per moment type. */
export interface AutoEditSettings {
  faceTracking: boolean;
  speakerTracking: boolean;
  autoReframe: boolean;
  dynamicZoom: boolean;
  smoothCuts: boolean;
  backgroundBlur: boolean;
  noiseReduction: boolean;
  audioLeveling: boolean;
  silenceRemoval: boolean;
  deadSpaceRemoval: boolean;
}

export const DEFAULT_AUTO_EDIT_SETTINGS: AutoEditSettings = {
  faceTracking: true,
  speakerTracking: true,
  autoReframe: true,
  dynamicZoom: true,
  smoothCuts: true,
  backgroundBlur: false,
  noiseReduction: true,
  audioLeveling: true,
  silenceRemoval: true,
  deadSpaceRemoval: true,
};

/** Caption customization layered on top of the base CaptionStyle preset. */
export interface CaptionCustomization {
  emojiReactions: boolean;
  wordHighlighting: boolean;
  fontFamily: string;
  textColor: string;
  highlightColor: string;
  position: "top" | "center" | "bottom";
  verticalOffsetPercent: number; // fine-tune within the chosen position band
}

export const DEFAULT_CAPTION_CUSTOMIZATION: CaptionCustomization = {
  emojiReactions: false,
  wordHighlighting: true,
  fontFamily: "Inter",
  textColor: "#ffffff",
  highlightColor: "#7c3aed",
  position: "bottom",
  verticalOffsetPercent: 0,
};

export type ExportResolution = "720p" | "1080p" | "1440p" | "4k";
export type ExportPlatformPreset = "tiktok" | "instagram_reels" | "youtube_shorts" | "facebook_reels" | "snapchat_spotlight";

export interface ExportPlatformPresetDefinition {
  id: ExportPlatformPreset;
  label: string;
  aspectRatio: string;
  recommendedResolution: ExportResolution;
  maxDurationSeconds: number;
}

export const EXPORT_PLATFORM_PRESETS: ExportPlatformPresetDefinition[] = [
  { id: "tiktok", label: "TikTok", aspectRatio: "9:16", recommendedResolution: "1080p", maxDurationSeconds: 600 },
  { id: "instagram_reels", label: "Instagram Reels", aspectRatio: "9:16", recommendedResolution: "1080p", maxDurationSeconds: 90 },
  { id: "youtube_shorts", label: "YouTube Shorts", aspectRatio: "9:16", recommendedResolution: "1080p", maxDurationSeconds: 180 },
  { id: "facebook_reels", label: "Facebook Reels", aspectRatio: "9:16", recommendedResolution: "1080p", maxDurationSeconds: 90 },
  { id: "snapchat_spotlight", label: "Snapchat Spotlight", aspectRatio: "9:16", recommendedResolution: "1080p", maxDurationSeconds: 60 },
];

export const EXPORT_RESOLUTIONS: { value: ExportResolution; label: string; pixelHeight: number }[] = [
  { value: "720p", label: "720p HD", pixelHeight: 1280 },
  { value: "1080p", label: "1080p Full HD", pixelHeight: 1920 },
  { value: "1440p", label: "1440p QHD", pixelHeight: 2560 },
  { value: "4k", label: "4K Ultra HD", pixelHeight: 3840 },
];

export interface ExportSettings {
  resolution: ExportResolution;
  platforms: ExportPlatformPreset[];
}

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  resolution: "1080p",
  platforms: ["tiktok"],
};

export interface DetectedHighlight {
  id: string;
  title: string;
  startSeconds: number;
  endSeconds: number;
  viralityScore: number; // 0-100 — kept for backward compatibility; see `scores` for the full breakdown
  hookReason: string;
  transcriptPreview: string;
  selected: boolean;
  captionStyle: CaptionStyle;
  cropMode: "auto-face" | "center" | "custom";
  status: "pending" | "rendering" | "ready" | "failed";
  renderProgress: number;
  /** Smart AI Analysis additions — optional so existing code paths that don't set them keep working. */
  momentType?: MomentType;
  scores?: ClipScoreBreakdown;
  autoEdit?: AutoEditSettings;
  captionCustomization?: CaptionCustomization;
  exportSettings?: ExportSettings;
  /** Workspace: user-defined tags for search/filtering. */
  tags?: string[];
  /** Analytics: the specific transcript moments the AI cited as justification for selecting this clip. */
  selectionEvidence?: ClipSelectionEvidence[];
  /** Smart Clip Improvements applied via "AI Enhance". */
  enhancements?: ClipEnhancement[];
  /** Workspace: Version History — snapshots of prior edit states. */
  versionHistory?: ClipVersionEntry[];
}

export interface SourceVideo {
  fileName: string;
  fileSizeBytes: number;
  durationSeconds: number;
  url: string;
  thumbnailUrl?: string;
}
