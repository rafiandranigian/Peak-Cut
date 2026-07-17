import "server-only";

export interface ContentVariant {
  id: string;
  label: string;
  title: string;
  description: string;
  hashtags: string[];
  keywords: string[];
  seoScore: number;
  thumbnailSuggestion: string;
}

/**
 * Generates multiple stylistically distinct content packages (title +
 * description + hashtags + keywords + SEO score + thumbnail suggestion) for
 * a clip, so the user can compare approaches rather than get one fixed
 * answer. Real implementation calls the Anthropic API; kept as a direct
 * fetch to match the pattern used in highlight-detection.ts and script-writer.
 */
export async function generateContentVariants(input: {
  clipTitle: string;
  transcriptPreview: string;
  momentType?: string;
  platform?: "tiktok" | "instagram_reels" | "youtube_shorts" | "facebook_reels" | "snapchat_spotlight";
}): Promise<ContentVariant[]> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set. Configure it in .env to enable content optimization.");
  }

  const prompt = `You are a short-form video content strategist. Given this clip, generate 3 DIFFERENT
content packages representing different stylistic approaches: (1) "Curiosity Hook" — title/description
built around an open loop, (2) "Direct & Clear" — plainly states the value, (3) "Bold & Punchy" — high-energy,
provocative framing. For each, return JSON with:
- label: one of "Curiosity Hook", "Direct & Clear", "Bold & Punchy"
- title: <= 70 characters, platform-native style
- description: 1-2 sentences, includes a soft call to action
- hashtags: 5-8 relevant hashtags (no # symbol, lowercase, no spaces)
- keywords: 5-8 SEO keywords/phrases a viewer might search for
- seoScore: 0-100 estimate of discoverability given the title/description/hashtags
- thumbnailSuggestion: one sentence describing an ideal thumbnail frame or overlay text

Clip title: ${input.clipTitle}
Moment type: ${input.momentType ?? "unspecified"}
Target platform: ${input.platform ?? "general short-form"}
Transcript excerpt: ${input.transcriptPreview}

Respond with ONLY a JSON array of 3 objects, no prose.`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) throw new Error(`Content generation failed: ${res.status} ${await res.text()}`);

  const data = await res.json();
  const text = data.content?.[0]?.text ?? "[]";
  const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());

  return parsed.map((v: any, i: number) => ({
    id: `variant-${i}`,
    label: v.label ?? `Version ${i + 1}`,
    title: v.title ?? "",
    description: v.description ?? "",
    hashtags: Array.isArray(v.hashtags) ? v.hashtags : [],
    keywords: Array.isArray(v.keywords) ? v.keywords : [],
    seoScore: v.seoScore ?? 50,
    thumbnailSuggestion: v.thumbnailSuggestion ?? "",
  }));
}
