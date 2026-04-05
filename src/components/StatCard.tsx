import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: "default" | "primary" | "success" | "warning" | "destructive";
}

const variantStyles = {
  default: {
    icon: "bg-muted text-muted-foreground",
    accent: "from-muted-foreground/20",
    glow: "",
  },
  primary: {
    icon: "bg-gradient-primary text-white shadow-glow-primary",
    accent: "from-[hsl(245,58%,56%)]",
    glow: "hover:shadow-glow-primary",
  },
  success: {
    icon: "bg-success text-white",
    accent: "from-success",
    glow: "",
  },
  warning: {
    icon: "bg-warning text-white",
    accent: "from-warning",
    glow: "",
  },
  destructive: {
    icon: "bg-destructive text-white",
    accent: "from-destructive",
    glow: "",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = "default",
}: StatCardProps) {
  const styles = variantStyles[variant];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border/50 bg-white p-6 shadow-card transition-all duration-300 hover-lift",
        styles.glow
      )}
    >
      {/* Left accent gradient */}
      <div
        className={cn(
          "absolute inset-y-0 left-0 w-1 rounded-r-full bg-gradient-to-b to-transparent",
          styles.accent
        )}
      />

      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold tracking-tight text-foreground">
            {value}
          </p>
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
          {trend && (
            <p
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
                trend.isPositive
                  ? "bg-success/10 text-success"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}%
              <span className="font-normal text-muted-foreground">vs last week</span>
            </p>
          )}
        </div>
        <div
          className={cn(
            "rounded-xl p-3 transition-transform duration-300 group-hover:scale-110",
            styles.icon
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
