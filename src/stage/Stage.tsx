import { useEffect, useRef } from "react";
import type { PaletteName } from "../config";

type Engine = ReturnType<typeof import("./engine").startStage>;

/** The fixed canvas behind the page. Three.js loads after the text is on screen. */
export function Stage({ palette }: { palette: PaletteName }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine>(null);
  const wanted = useRef(palette);

  useEffect(() => {
    let gone = false;
    import("./engine")
      .then(({ startStage }) => {
        if (gone || !canvas.current) return;
        engine.current = startStage(canvas.current, wanted.current);
        canvas.current.dataset.ready = "";
      })
      // Without WebGL the page still works; only the particles are missing.
      .catch((e) => { document.documentElement.dataset.stage = "off"; console.warn("The 3D stage could not start:", e); });
    return () => { gone = true; engine.current?.stop(); engine.current = null; };
  }, []);

  useEffect(() => { wanted.current = palette; engine.current?.setPalette(palette); }, [palette]);

  return <canvas ref={canvas} className="stage" aria-hidden="true" />;
}
