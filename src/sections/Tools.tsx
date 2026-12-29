import { useState } from "react";
import { places, tools, type PlaceId } from "../data";
import { Choice } from "../demos/ui";

const usedIn = Object.assign({}, ...Object.values(tools)) as Record<string, PlaceId[]>;
const ids = Object.keys(places) as PlaceId[];
type Pick = { tool: string } | { place: PlaceId };

export function Tools() {
  const [pick, set] = useState<Pick>({ tool: "RAG" });
  const litPlaces = "tool" in pick ? usedIn[pick.tool] : [pick.place];
  const litTools = "tool" in pick ? [pick.tool] : Object.keys(usedIn).filter((t) => usedIn[t].includes(pick.place));
  const group = (kind: "job" | "project") => ids.filter((id) => places[id].kind === kind).map((id) => (
    <Choice key={id} className={"place" + (litPlaces.includes(id) ? " lit" : "")} on={"place" in pick && pick.place === id} onPick={() => set({ place: id })}>
      <b>{places[id].name}</b><span>{places[id].note}</span>
    </Choice>
  ));

  return (
    <section id="tools" className="wrap tools">
      <div className="head">
        <h2>The tools, and where I've used them</h2>
        <p>Pick a tool to see the jobs and projects behind it, or pick a job to see its tools.</p>
      </div>
      <div className="map">
        <div className="kit">
          {Object.entries(tools).map(([name, list]) => (
            <div key={name}>
              <h3>{name}</h3>
              <div className="chips">{Object.keys(list).map((t) => <Choice key={t} className={"chip" + (litTools.includes(t) ? " lit" : "")} on={"tool" in pick && pick.tool === t} onPick={() => set({ tool: t })}>{t}</Choice>)}</div>
            </div>
          ))}
          <small>Also comfortable with Azure, Linux, Git, Postman, Jira, HTML, CSS and Bootstrap.</small>
        </div>
        <div className="used">
          <div className="shape" data-shape="globe" />
          <p className="say" aria-live="polite">{"tool" in pick ? `${pick.tool}: used in ${litPlaces.length === 1 ? "one place" : litPlaces.length + " places"}` : `${places[pick.place].name}: ${litTools.length} tools`}</p>
          <div className="places">{group("job")}</div>
          <div className="places">{group("project")}</div>
        </div>
      </div>
    </section>
  );
}
