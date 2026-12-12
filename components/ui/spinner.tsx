import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

/** Decorative spinner. Pair it with visible or screen-reader text describing what is loading. */
export function Spinner({ size = 18, className }: { size?: number; className?: string }) {
  return <Loader2 size={size} aria-hidden="true" className={cn("animate-spin motion-reduce:animate-none", className)} />;
}
