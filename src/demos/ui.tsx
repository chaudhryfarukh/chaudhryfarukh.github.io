import { useEffect, useState, type ReactNode } from "react";

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms));

/** Wraps a list of toggle-like buttons. */
export function Choice({ on, onPick, children, className = "chip", ...rest }: { on: boolean; onPick: () => void; children: ReactNode; className?: string; lang?: string; dir?: "rtl" }) {
  return <button type="button" className={className} aria-pressed={on} onClick={onPick} {...rest}>{children}</button>;
}

/** Counts up from the last value to the next. */
export function useCount(value: number, ms = 450) {
  const [shown, set] = useState(value);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { set(value); return; }
    const start = performance.now(), first = shown;
    let raf = requestAnimationFrame(function step(now) {
      const k = Math.min(1, (now - start) / ms);
      set(first + (value - first) * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}
