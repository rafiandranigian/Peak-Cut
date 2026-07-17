export type SubscriptionTier = "free" | "creator" | "pro" | "studio";
export type ProjectStatus = "uploading" | "processing" | "ready" | "failed";
export type ClipStatus = "pending" | "rendering" | "ready" | "failed";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          workspace_id: string | null;
          subscription_tier: SubscriptionTier;
          ai_credits_remaining: number;
          ai_credits_total: number;
          storage_used_bytes: number;
          storage_limit_bytes: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & { id: string; email: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      workspaces: {
        Row: {
          id: string;
          name: string;
          owner_id: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["workspaces"]["Row"]> & { name: string; owner_id: string };
        Update: Partial<Database["public"]["Tables"]["workspaces"]["Row"]>;
      };
      projects: {
        Row: {
          id: string;
          owner_id: string;
          workspace_id: string | null;
          folder_id: string | null;
          title: string;
          source_url: string;
          source_duration_seconds: number | null;
          thumbnail_url: string | null;
          status: ProjectStatus;
          is_favorite: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["projects"]["Row"]> & {
          owner_id: string;
          title: string;
          source_url: string;
        };
        Update: Partial<Database["public"]["Tables"]["projects"]["Row"]>;
      };
      clips: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          start_seconds: number;
          end_seconds: number;
          virality_score: number;
          hook_reason: string | null;
          caption_style: string;
          render_url: string | null;
          thumbnail_url: string | null;
          status: ClipStatus;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["clips"]["Row"]> & {
          project_id: string;
          title: string;
          start_seconds: number;
          end_seconds: number;
        };
        Update: Partial<Database["public"]["Tables"]["clips"]["Row"]>;
      };
      folders: {
        Row: { id: string; owner_id: string; name: string; created_at: string };
        Insert: Partial<Database["public"]["Tables"]["folders"]["Row"]> & { owner_id: string; name: string };
        Update: Partial<Database["public"]["Tables"]["folders"]["Row"]>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      subscription_tier: SubscriptionTier;
      project_status: ProjectStatus;
      clip_status: ClipStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
