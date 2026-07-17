import type { ClipScoreBreakdown } from "@/types/studio";
import { cn, formatDuration } from "@/lib/utils";

const SCORE_ROWS: { key: keyof ClipScoreBreakdown; label: string }[] = [
  { key: "viralScore", label: "Viral score" },
  { key: "engagementScore", label: "Engagement" },
  { key: "hookScore", label: "Hook strength" },
  { key: "retentionPrediction", label: "Retention prediction" },
  { key: "emotionalIntensity", label: "Emotional intensity" },
  { key: "comedyRating", label: "Comedy rating" },
  { key: "actionRating", label: "Action rating" },
  { key: "storyScore", label: "Story quality" },
  { key: "educationalScore", label: "Educational value" },
  { key: "predictedViewsScore", label: "Predicted reach" },
  { key: "overallQuality", label: "Overall quality" },
];

function barColor(value: number) {
  if (value >= 75) return "bg-success";
  if (value >= 50) return "bg-primary";
  if (value >= 25) return "bg-warning";
  return "bg-danger";
}

export function ScoreBreakdownPanel({ scores }: { scores: ClipScoreBreakdown }) {
  return (
    <div className="space-y-2.5">
      <div className="mb-1 flex items-center justify-between rounded-lg bg-surface-2/60 px-3 py-2 text-xs">
        <span className="text-muted-foreground">Estimated watch time</span>
        <span className="font-medium">{formatDuration(scores.estimatedWatchTimeSeconds)}</span>
      </div>
      {SCORE_ROWS.map((row) => {
        const value = scores[row.key];
        return (
          <div key={row.key}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-medium">{value}</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
              <div
                className={cn("h-full rounded-full transition-all", barColor(value))}
                style={{ width: `${value}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
