import { useEffect, useLayoutEffect, useRef } from "react";
import type { PaletteName } from "../config";
import { startTrail } from "./trail";

/** Turns on the metal cursor (drawn by the browser, see styles.css) and the light behind it. */
export function Cursor({ palette }: { palette: PaletteName }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const trail = useRef<ReturnType<typeof startTrail>>(null);

  useLayoutEffect(() => {
    document.documentElement.dataset.cursor = "metal";
    return () => { delete document.documentElement.dataset.cursor; };
  }, []);
  useEffect(() => {
    if (!canvas.current || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    trail.current = startTrail(canvas.current, palette);
    return () => { trail.current?.stop(); trail.current = null; };
  }, []);
  useEffect(() => trail.current?.setPalette(palette), [palette]);

  return <canvas ref={canvas} className="trail" aria-hidden="true" />;
}
