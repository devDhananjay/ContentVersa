import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FilterButton({
  action = "apply",
  children,
  className,
  loading,
  type = action === "apply" ? "submit" : "button",
  ...props
}: Omit<ButtonProps, "asChild" | "variant"> & { action?: "apply" | "clear" }) {
  const Icon = action === "apply" ? SlidersHorizontal : RotateCcw;

  return (
    <Button
      {...props}
      type={type}
      variant={action === "apply" ? "default" : "outline"}
      loading={loading}
      className={cn(
        "min-h-11 gap-2 rounded-xl px-3.5 font-semibold motion-reduce:transition-none motion-reduce:active:scale-100",
        action === "clear" && "border-border/80 bg-background text-muted-foreground shadow-none hover:border-primary/30",
        className,
      )}
    >
      {!loading && <Icon aria-hidden="true" className="size-4 shrink-0" />}
      {children}
    </Button>
  );
}
