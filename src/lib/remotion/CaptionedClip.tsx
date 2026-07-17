import { AbsoluteFill, OffthreadVideo, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import type { CaptionCustomization, CaptionStyle, TranscriptWord } from "@/types/studio";

export interface CaptionedClipProps {
  videoSrc: string;
  words: TranscriptWord[]; // timestamps relative to the clip, not the source video
  captionStyle: CaptionStyle;
  /** Optional fine-tuning layered on top of the captionStyle preset (font, colors, position, emoji reactions). */
  customization?: CaptionCustomization;
}

const STYLE_MAP: Record<CaptionStyle, { fontSize: number; color: string; highlight: string; weight: number; uppercase: boolean }> = {
  "bold-center": { fontSize: 76, color: "#ffffff", highlight: "#7c3aed", weight: 800, uppercase: true },
  "clean-minimal": { fontSize: 56, color: "#ffffff", highlight: "#ffffff", weight: 500, uppercase: false },
  "karaoke-yellow": { fontSize: 68, color: "#ffffff", highlight: "#facc15", weight: 800, uppercase: true },
  "brand-kit": { fontSize: 64, color: "#ffffff", highlight: "#38bdf8", weight: 700, uppercase: false },
  // TikTok's native caption look: big, centered, heavy black outline, white-to-highlight-color word pop.
  tiktok: { fontSize: 72, color: "#ffffff", highlight: "#fe2c55", weight: 800, uppercase: false },
  // Instagram Reels look: rounded, slightly smaller, soft highlight pill.
  instagram: { fontSize: 60, color: "#ffffff", highlight: "#ffffff", weight: 700, uppercase: false },
  // YouTube Shorts look: clean sans, red accent on the active word.
  "youtube-shorts": { fontSize: 64, color: "#ffffff", highlight: "#ff0000", weight: 700, uppercase: false },
};

/** Simple keyword-triggered emoji reactions, used when customization.emojiReactions is on. */
const EMOJI_TRIGGERS: { pattern: RegExp; emoji: string }[] = [
  { pattern: /\b(lol|lmao|haha|funny|hilarious)\b/i, emoji: "😂" },
  { pattern: /\b(insane|crazy|unbelievable|wow|whoa)\b/i, emoji: "🤯" },
  { pattern: /\b(love|amazing|beautiful)\b/i, emoji: "❤️" },
  { pattern: /\b(fire|lit|goated|best)\b/i, emoji: "🔥" },
  { pattern: /\b(no way|what|huh)\b/i, emoji: "😱" },
  { pattern: /\b(sad|cry|crying)\b/i, emoji: "😢" },
];

function emojiForWord(word: string): string | null {
  const match = EMOJI_TRIGGERS.find((t) => t.pattern.test(word));
  return match?.emoji ?? null;
}

const POSITION_TO_PADDING: Record<CaptionCustomization["position"], { justifyContent: string; paddingBottom: number; paddingTop: number }> = {
  bottom: { justifyContent: "flex-end", paddingBottom: 220, paddingTop: 0 },
  center: { justifyContent: "center", paddingBottom: 0, paddingTop: 0 },
  top: { justifyContent: "flex-start", paddingBottom: 0, paddingTop: 160 },
};

/** Renders one video, with the current word-window burned in as an animated caption. */
export const CaptionedClip: React.FC<CaptionedClipProps> = ({ videoSrc, words, captionStyle, customization }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const preset = STYLE_MAP[captionStyle];

  // customization overrides layer on top of the preset without discarding it
  const color = customization?.textColor ?? preset.color;
  const highlight = customization?.highlightColor ?? preset.highlight;
  const fontFamily = customization?.fontFamily ?? "Inter";
  const position = customization?.position ?? "bottom";
  const wordHighlighting = customization?.wordHighlighting ?? true;
  const emojiReactions = customization?.emojiReactions ?? false;
  const { justifyContent, paddingBottom, paddingTop } = POSITION_TO_PADDING[position];
  const offsetPx = customization?.verticalOffsetPercent
    ? (customization.verticalOffsetPercent / 100) * 1920
    : 0;

  // Show a rolling window of ~4 words centered on current time, karaoke-highlighting the active word
  const activeIndex = words.findIndex((w) => t >= w.start && t <= w.end);
  const windowStart = Math.max(0, activeIndex - 1);
  const windowWords = words.slice(windowStart, windowStart + 4);
  const activeWord = activeIndex >= 0 ? words[activeIndex] : null;
  const emoji = emojiReactions && activeWord ? emojiForWord(activeWord.text) : null;

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <OffthreadVideo src={videoSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill
        style={{
          justifyContent,
          alignItems: "center",
          paddingBottom,
          paddingTop,
          paddingLeft: 40,
          paddingRight: 40,
          transform: offsetPx ? `translateY(${offsetPx}px)` : undefined,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "0 14px",
            fontFamily: `${fontFamily}, sans-serif`,
            fontWeight: preset.weight,
            fontSize: preset.fontSize,
            textTransform: preset.uppercase ? "uppercase" : "none",
            textShadow: "0 4px 20px rgba(0,0,0,0.6)",
          }}
        >
          {windowWords.map((w, i) => {
            const isActive = t >= w.start && t <= w.end;
            const scale = interpolate(t, [w.start, w.start + 0.08], [0.85, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <span
                key={`${w.text}-${w.start}-${i}`}
                style={{
                  color: isActive && wordHighlighting ? highlight : color,
                  transform: `scale(${isActive ? scale : 1})`,
                  transition: "color 0.1s linear",
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
        {emoji && (
          <div
            style={{
              marginTop: 12,
              fontSize: 64,
              transform: `scale(${interpolate(t, [activeWord!.start, activeWord!.start + 0.15], [0.5, 1.2], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })})`,
            }}
          >
            {emoji}
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
