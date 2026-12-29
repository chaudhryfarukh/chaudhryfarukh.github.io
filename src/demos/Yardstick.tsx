import { useState } from "react";

// 16 cases and this drop come from the project's sample report. Other sizes scale with the square root of the count.
const DROP = -18.8, HALF_AT_16 = 21.45;
const x = (points: number) => ((points + 52) / 86) * 100;

export function Yardstick() {
  const [n, set] = useState(16);
  const half = HALF_AT_16 * Math.sqrt(16 / n), lo = Math.max(-50, DROP - half), hi = DROP + half, real = hi < 0;
  return (
    <div className="panel demo">
      <p className="lead-in"><b>A prompt change drops the pass rate by 19 points</b>Is that real, or noise?</p>
      <div className={"plot" + (real ? " real" : "")}>
        <div className="zero" style={{ left: x(0) + "%" }} />
        <div className="range" style={{ left: x(lo) + "%", width: x(hi) - x(lo) + "%" }} />
        <div className="dot" style={{ left: x(DROP) + "%" }} />
        {[[-40, "-40"], [-20, "-20"], [0, "No change"], [20, "+20"]].map(([v, t]) => <span key={t} style={{ left: x(+v) + "%" }}>{t}</span>)}
      </div>
      <label htmlFor="cases">Test cases: <output>{n}</output></label>
      <input id="cases" type="range" min={8} max={120} value={n} onChange={(e) => set(+e.target.value)} />
      <p className="say" aria-live="polite">{real ? "The whole range is below zero. It's a real regression, so the pull request is blocked." : "The range still includes no change. This could be noise, so the pull request passes."}</p>
      <small>The interval at 16 cases is from the project's sample report. Other sizes are scaled from it.</small>
    </div>
  );
}
