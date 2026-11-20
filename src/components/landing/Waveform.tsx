import { cn } from "@/lib/utils";

const HEIGHTS = [40, 70, 55, 90, 65, 100, 75, 50, 85, 60, 95, 45, 70, 55, 80, 40];

export function Waveform({
  bars = 16,
  className,
  barClassName,
}: {
  bars?: number;
  className?: string;
  barClassName?: string;
}) {
  return (
    <div className={cn("flex h-8 items-center gap-[3px]", className)} aria-hidden>
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={cn("animate-wave w-[3px] rounded-full bg-gradient-secondary", barClassName)}
          style={{
            height: `${HEIGHTS[i % HEIGHTS.length]}%`,
            animationDelay: `${(i % 8) * 0.12}s`,
          }}
        />
      ))}
    </div>
  );
}
