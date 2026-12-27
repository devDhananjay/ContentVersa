import type { IndexQuote } from "@/lib/finance/types";
import { ChangeBadge } from "./change-badge";
import { cn } from "@/lib/utils";

interface IndexCardProps {
  index: IndexQuote;
  compact?: boolean;
  className?: string;
}

export function IndexCard({ index, compact, className }: IndexCardProps) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-xl border border-border/75 bg-card shadow-sm",
        compact ? "px-2.5 py-2" : "p-3 sm:p-4",
        className
      )}
    >
      <p className="text-xs font-semibold text-muted-foreground">
        {index.name}
      </p>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span
          className={cn(
            "font-display font-bold tabular-nums",
            compact ? "text-sm" : "text-xl tracking-tight sm:text-2xl"
          )}
        >
          {index.price.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <ChangeBadge
          change={index.change}
          changePercent={index.changePercent}
          size="xs"
        />
      </div>
    </div>
  );
}
