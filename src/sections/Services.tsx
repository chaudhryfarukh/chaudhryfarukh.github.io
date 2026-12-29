import type { ReactNode } from "react";
import { services } from "../data";
import type { BriefTools } from "../useBrief";

const glyphs: Record<(typeof services)[number]["glyph"], ReactNode> = {
  agent: <><path d="M6 32h14M44 32h14" /><rect x="20" y="16" width="24" height="32" rx="7" /><path className="hot" d="m26 32 5 5 8-10" /></>,
  search: <><path d="M14 8h24l12 12v36H14z" /><path d="M38 8v12h12M22 28h20M22 48h14" /><path className="hot" d="M22 38h20" /></>,
  app: <><rect x="6" y="11" width="52" height="42" rx="7" /><path d="M6 23h52" /><path className="hot" d="M16 33h14v11H16zM38 33h10M38 43h10" /></>,
  rescue: <><path d="M32 6 54 15v17c0 13-9 21-22 26C19 53 10 45 10 32V15z" /><path className="hot" d="m34 18-9 14h13l-8 14" /></>,
  test: <><path d="M6 52h52" /><path d="M8 50c14-1 13-34 24-34s10 33 24 34" /><path className="hot" d="M20 10v46" /></>,
  pay: <><path d="M10 22h38M38 11l11 11-11 11" /><path className="hot" d="M54 43H16M26 32 15 43l11 11" /></>,
  cloud: <><path d="M18 40a11 11 0 1 1 3-21.500A15 15 0 0 1 49 23a9 9 0 0 1-1 17" /><path className="hot" d="M33 56V32M23 41l10-10 10 10" /></>,
};

/** Keeps hyphenated words such as "AI-built" on one line. */
const whole = (t: string) => t.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="nb">{part}</span> : part));

export function Services({ b }: { b: BriefTools }) {
  return (
    <section id="services" className="pale">
      <div className="wrap">
        <div className="head">
          <h2>What I can build for you</h2>
          <p>Pick one or more. They go straight into the project brief at the bottom of the page.</p>
        </div>
        <div className="bento">
          {services.map((s) => {
            const on = b.brief.chosen.includes(s.id);
            return (
              <article key={s.id} className={("wide" in s ? "wide " : "") + (on ? "on" : "")}>
                <svg viewBox="0 0 64 64" aria-hidden="true">{glyphs[s.glyph]}</svg>
                <h3>{whole(s.title)}</h3>
                <p>{s.text}</p>
                <ul>{s.gets.map((g) => <li key={g}>{g}</li>)}</ul>
                <footer>
                  <button type="button" className="btn" aria-pressed={on} aria-label={`Add to brief: ${s.title}`} onClick={() => b.toggle(s.id)}>{on ? "In your brief" : "Add to brief"}</button>
                  <span>{s.proof[0]}<a href={"#" + s.proof[1]}>{s.proof[1]}</a></span>
                </footer>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
