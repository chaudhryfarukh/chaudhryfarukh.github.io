import { m } from "motion/react";
import { useState } from "react";
import { wait } from "./ui";

const LANES = Array.from({ length: 12 }, (_, i) => i);

export function Mawid() {
  const [race, setRace] = useState<{ id: number; times: number[]; winner: number; over: boolean }>({ id: 0, times: LANES.map(() => 0), winner: 6, over: true });

  const go = async () => {
    const times = LANES.map(() => 0.5 + Math.random() * 1.1), winner = times.indexOf(Math.min(...times)), id = race.id + 1;
    setRace({ id, times, winner, over: false });
    await wait(Math.max(...times) * 1000 + 100);
    setRace({ id, times, winner, over: true });
  };

  return (
    <div className="panel demo">
      <p className="lead-in"><b>Consultation, Dr. Sara <span className="nb">Al-Qahtani</span></b>Sunday, 6:15 PM. One slot left.</p>
      <div className="lanes">
        {LANES.map((i) => (
          <div key={i} className={race.over && i === race.winner ? "win" : ""}>
            <span>{i + 1}</span>
            <i><m.u key={race.id} initial={race.id ? { scaleX: 0 } : false} animate={{ scaleX: 1 }} transition={{ duration: race.times[i], ease: "easeIn" }} /></i>
            <span>{race.over ? (i === race.winner ? "Booked" : "Slot taken") : ""}</span>
          </div>
        ))}
      </div>
      <p className="say" aria-live="polite">{race.over ? `Request ${race.winner + 1} gets the slot. The other 11 are told it's taken and can pick another time.` : "Twelve patients press Confirm at the same moment."}</p>
      <button className="btn solid" type="button" disabled={!race.over} onClick={go}>Send 12 requests at once</button>
      <small>Simulation of the project's concurrency test: 12 simultaneous requests, one booking.</small>
    </div>
  );
}
