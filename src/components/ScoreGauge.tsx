import { cn } from "@/lib/utils";

interface ScoreGaugeProps {
  label: string;
  score: number;
  description?: string;
}

export function ScoreGauge({ label, score, description }: ScoreGaugeProps) {
  const percentage = Math.round(score * 100);

  const getBarGradient = (score: number) => {
    if (score < 0.3)
      return "bg-gradient-to-r from-success/80 to-success";
    if (score < 0.7)
      return "bg-gradient-to-r from-warning/80 to-warning";
    return "bg-gradient-to-r from-destructive/80 to-destructive";
  };

  const getTextColor = (score: number) => {
    if (score < 0.3) return "text-success";
    if (score < 0.7) return "text-warning";
    return "text-destructive";
  };

  const getBgColor = (score: number) => {
    if (score < 0.3) return "bg-success/10";
    if (score < 0.7) return "bg-warning/10";
    return "bg-destructive/10";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-xs font-bold",
            getTextColor(score),
            getBgColor(score)
          )}
        >
          {percentage}%
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted/80">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700 ease-out progress-bar-animated",
            getBarGradient(score)
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
