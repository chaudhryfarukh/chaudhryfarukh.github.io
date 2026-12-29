import { useEffect, useMemo, useState } from "react";
import { services } from "./data";

export interface Brief { chosen: string[]; what: string; when: string; budget: string; name: string; reach: string }
const EMPTY: Brief = { chosen: [], what: "", when: "", budget: "", name: "", reach: "" };
const KEY = "project-brief";

/** The visitor's project brief. An unsent draft stays in their own browser. */
export function useBrief() {
  const [brief, set] = useState(EMPTY);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Brief>;
      const chosen = (saved.chosen ?? []).filter((id) => services.some((s) => s.id === id));
      set({ ...EMPTY, ...saved, chosen });
    } catch { /* no storage, no draft */ }
  }, []);

  const change = (patch: Partial<Brief>) => set((b) => {
    const next = { ...b, ...patch };
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* keep going without a draft */ }
    return next;
  });
  const toggle = (id: string) => change({ chosen: brief.chosen.includes(id) ? brief.chosen.filter((x) => x !== id) : [...brief.chosen, id] });

  const { text, subject } = useMemo(() => {
    const list = services.filter((s) => brief.chosen.includes(s.id)).map((s) => s.brief);
    const text = [
      "Hi Farukh,",
      list.length ? "I'd like to talk about:\n" + list.map((l) => "• " + l).join("\n") : "I'd like to talk about a project.",
      brief.what.trim(),
      [brief.when && "Timing: " + brief.when, brief.budget && "Budget: " + brief.budget].filter(Boolean).join("\n"),
      [brief.name.trim(), brief.reach.trim()].filter(Boolean).join("\n"),
    ].filter(Boolean).join("\n\n");
    return { text, subject: "Project: " + (list.join(", ") || "let's talk") };
  }, [brief]);

  return { brief, change, toggle, text, subject };
}
export type BriefTools = ReturnType<typeof useBrief>;
