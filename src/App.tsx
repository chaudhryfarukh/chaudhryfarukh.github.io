import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { contact, defaultPalette, palettes, showCursor, showPalettes, type PaletteName } from "./config";
import { Cursor } from "./cursors/Cursor";
import { Contact } from "./sections/Contact";
import { Services } from "./sections/Services";
import { Experience, Process } from "./sections/Story";
import { Tools } from "./sections/Tools";
import { Work, type Shot } from "./sections/Work";
import { Stage } from "./stage/Stage";
import { useBrief } from "./useBrief";

const NAV = [["work", "Work"], ["services", "Services"], ["tools", "Tools"], ["process", "Process"], ["experience", "Experience"]];

/** The logo: a cut letter F. public/favicon.svg is the same drawing for the browser tab. */
const Mark = () => (
  <svg viewBox="10 5 50 56" aria-hidden="true">
    <linearGradient id="mark" x1="0" y1="0" x2="1" y2="1"><stop stopColor="var(--a)" /><stop offset=".6" stopColor="var(--b)" /><stop offset="1" stopColor="var(--c)" /></linearGradient>
    <path fill="currentColor" d="M12 7H58L46 20H25V46L12 59Z" /><path fill="url(#mark)" d="M31 27H51L39 40H31Z" />
  </svg>
);

export function App() {
  const brief = useBrief();
  const [palette, setPalette] = useState<PaletteName>(defaultPalette);
  const dark = useRef<PaletteName>(palettes[defaultPalette].light ? "titanium" : defaultPalette); // where the menu button returns to
  const [shot, setShot] = useState<Shot | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // Before the first paint, so a saved theme never flashes the default one.
  useLayoutEffect(() => {
    if (!showPalettes) return;
    try {
      const p = localStorage.getItem("palette"), d = localStorage.getItem("palette-dark");
      if (d && d in palettes && !palettes[d as PaletteName].light) dark.current = d as PaletteName;
      if (p && p in palettes) {
        setPalette(p as PaletteName);
        if (!palettes[p as PaletteName].light) dark.current = p as PaletteName;
      }
    } catch { /* use the default */ }
  }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset.palette = palette;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palettes[palette].bar);
  }, [palette]);
  const paint = (p: PaletteName) => {
    setPalette(p);
    if (!palettes[p].light) dark.current = p;
    try { localStorage.setItem("palette", p); localStorage.setItem("palette-dark", dark.current); } catch { /* fine */ }
  };
  const isLight = !!palettes[palette].light, modeLabel = isLight ? "Switch to dark theme" : "Switch to light theme";
  useEffect(() => { if (shot) { dialog.current?.showModal(); dialog.current?.scrollTo(0, 0); } }, [shot]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a className="skip" href="#work">Skip to the work</a>
        <Stage palette={palette} />
        {showCursor && <Cursor palette={palette} />}
        <header className="bar">
          <a className="me" href="#top"><Mark />Farukh</a>
          <nav aria-label="Sections">{NAV.map(([id, label]) => <a key={id} href={"#" + id}>{label}</a>)}</nav>
          {showPalettes && <button type="button" className="mode" aria-label={modeLabel} title={modeLabel} onClick={() => paint(isLight ? dark.current : "light")}>
            <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.500v2.300M12 19.200v2.300M2.500 12h2.300M19.200 12h2.300M5.300 5.300l1.600 1.600M17.100 17.100l1.600 1.600M5.300 18.700l1.600-1.600M17.100 6.900l1.600-1.600" /></svg>
            <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.200 14.300A8.600 8.600 0 0 1 9.700 3.800a8.600 8.600 0 1 0 10.500 10.500Z" /></svg>
          </button>}
          <a className="btn solid" href="#contact">Start a project</a>
        </header>
        <main id="top">
          <section className="wrap hero">
            <div className="copy">
              <p className="who">Chaudhry Muhammad Farukh<span>Full-stack and AI engineer</span></p>
              <h1>I build web apps and AI tools for work that has to be right</h1>
              <p className="lead">Bookings that never clash, payments that balance, and AI answers that show their source. Six years of building web applications with Python, React and TypeScript.</p>
              <p className="two"><a className="btn solid" href="#contact">Start a project</a><a className="btn" href="#work">Try the demos</a></p>
              <p className="soft">Open to freelance projects, and to roles in Saudi Arabia, the UAE, the UK, the US and Canada.</p>
            </div>
            <div className="shape" data-shape="gyroscope"><Mark /></div>
          </section>
          <Work show={setShot} />
          <Services b={brief} />
          <Tools />
          <Process />
          <Experience />
          <Contact b={brief} />
        </main>
        <footer className="foot">
          <div className="wrap">
            <div><b>Chaudhry Muhammad Farukh</b><p className="links">
              <a href={"mailto:" + contact.email}>{contact.email}</a>
              <a href={contact.github} target="_blank" rel="noopener">GitHub</a>
              {contact.linkedin && <a href={contact.linkedin} target="_blank" rel="noopener">LinkedIn</a>}
              {contact.cv && <a href={contact.cv}>CV</a>}
            </p></div>
            <p className="soft">This site is built with React, TypeScript, Three.js, GLSL shaders, Motion and Vite.</p>
            {showPalettes && <div className="paint" role="group" aria-label="Page theme">
              {(Object.keys(palettes) as PaletteName[]).map((p) => (
                <button key={p} type="button" aria-pressed={p === palette} onClick={() => paint(p)}>{palettes[p].light ? <i className="day" /> : <i style={{ background: `linear-gradient(120deg, ${palettes[p].stops.join(", ")})` }} />}{palettes[p].label}</button>
              ))}
            </div>}
          </div>
        </footer>
        <dialog ref={dialog} className={shot?.tall ? "tall" : ""} onClose={() => setShot(null)} onClick={(ev) => { if (ev.target === dialog.current) dialog.current?.close(); }}>
          <button type="button" className="btn" onClick={() => dialog.current?.close()}>Close</button>
          {shot && <><img src={shot.src} alt={shot.caption} /><p>{shot.caption}</p></>}
        </dialog>
      </MotionConfig>
    </LazyMotion>
  );
}
