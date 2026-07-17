import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateContentVariants } from "@/lib/ai/content-optimizer";

const bodySchema = z.object({
  clipId: z.string().uuid(),
  clipTitle: z.string().min(1),
  transcriptPreview: z.string().default(""),
  momentType: z.string().optional(),
  platform: z
    .enum(["tiktok", "instagram_reels", "youtube_shorts", "facebook_reels", "snapchat_spotlight"])
    .optional(),
});

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { clipId, clipTitle, transcriptPreview, momentType, platform } = parsed.data;

  try {
    const variants = await generateContentVariants({ clipTitle, transcriptPreview, momentType, platform });

    const { error } = await supabase.from("clip_content_variants").insert(
      variants.map((v) => ({
        clip_id: clipId,
        label: v.label,
        title: v.title,
        description: v.description,
        hashtags: v.hashtags,
        keywords: v.keywords,
        seo_score: v.seoScore,
        thumbnail_suggestion: v.thumbnailSuggestion,
      }))
    );

    if (error) throw new Error(error.message);

    return NextResponse.json({ variants });
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? "Content generation failed" }, { status: 500 });
  }
}
