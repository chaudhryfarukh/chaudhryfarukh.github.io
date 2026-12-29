import { useRef, useState } from "react";
import { wait } from "./ui";

const STEPS = [5, 20, 50, 100];
const DOTS = Array.from({ length: 40 }, (_, i) => i);
type State = { share: number; done: number; at: number; failed: boolean; say: string };

export function Release() {
  const [s, set] = useState<State>({ share: 20, done: 1, at: 1, failed: false, say: "20% of traffic. Checking errors and response times." });
  const job = useRef(0);

  const ship = async (broken: boolean) => {
    const me = ++job.current;
    for (let i = 0; i < 4; i++) {
      set({ share: STEPS[i], done: i, at: i, failed: false, say: i < 3 ? `${STEPS[i]}% of traffic. Checking errors and response times.` : "Everyone is on the new version." });
      await wait(1000);
      if (me !== job.current) return;
      if (broken && i === 1) {
        set({ share: 20, done: 1, at: 1, failed: true, say: "Errors are up at 20%. Stopping the release." });
        await wait(1300);
        if (me === job.current) set({ share: 0, done: 0, at: 1, failed: true, say: "Everyone is back on the old version. 80% of users never saw the problem." });
        return;
      }
    }
    set((p) => ({ ...p, done: 4 }));
  };

  return (
    <div className="panel demo">
      <p className="lead-in"><b>A new version goes to 5% of users first</b>Bad numbers send everyone back.</p>
      <div className="crowd" role="img" aria-label={`${s.share}% of traffic on the new version`}>{DOTS.map((i) => <i key={i} className={i < (s.share / 100) * 40 ? (s.failed ? "err" : "new") : ""} />)}</div>
      <ol className="rollout">{STEPS.map((p, i) => <li key={p} className={s.failed && i === s.at ? "stop" : i < s.done ? "ok" : !s.failed && i === s.at ? "now" : ""}>{p}%</li>)}</ol>
      <p className="say" aria-live="polite">{s.say}</p>
      <div className="two"><button className="btn solid" type="button" onClick={() => ship(false)}>Ship a good version</button><button className="btn" type="button" onClick={() => ship(true)}>Ship a broken one</button></div>
    </div>
  );
}
