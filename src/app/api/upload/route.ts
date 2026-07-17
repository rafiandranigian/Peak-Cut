import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getUploadUrl, sourceKey, publicUrlFor } from "@/lib/r2";

const bodySchema = z.object({
  fileName: z.string().min(1),
  fileSizeBytes: z.number().positive(),
  contentType: z.string().startsWith("video/"),
});

export async function POST(req: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { fileName, fileSizeBytes, contentType } = parsed.data;

  const { data: profile } = await supabase
    .from("profiles")
    .select("storage_used_bytes, storage_limit_bytes")
    .eq("id", user.id)
    .single();

  if (profile && profile.storage_used_bytes + fileSizeBytes > profile.storage_limit_bytes) {
    return NextResponse.json(
      { error: "Storage limit exceeded. Upgrade your plan or delete old projects." },
      { status: 402 }
    );
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .insert({
      owner_id: user.id,
      title: fileName.replace(/\.[^/.]+$/, ""),
      source_url: "",
      status: "uploading",
    })
    .select()
    .single();

  if (projectError || !project) {
    return NextResponse.json({ error: projectError?.message ?? "Could not create project" }, { status: 500 });
  }

  const key = sourceKey(user.id, project.id, fileName);
  const uploadUrl = await getUploadUrl(key, contentType);
  const finalUrl = publicUrlFor(key);

  await supabase.from("projects").update({ source_url: finalUrl }).eq("id", project.id);

  return NextResponse.json({ projectId: project.id, uploadUrl, fileUrl: finalUrl });
}
