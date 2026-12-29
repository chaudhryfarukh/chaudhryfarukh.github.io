import { useState } from "react";
import { useCount } from "./ui";

const money = (minor: number) => (minor / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const SUM = 7500; // whole halalas, never fractions

export function Ledger() {
  const [s, set] = useState({ turki: 116500, lama: 39000, paid: 1, retry: false });
  const pay = () => set((p) => {
    const from = p.turki < SUM ? { turki: 124000, lama: 31500 } : p;
    return { turki: from.turki - SUM, lama: from.lama + SUM, paid: p.paid + 1, retry: false };
  });
  const turki = useCount(s.turki), lama = useCount(s.lama);
  return (
    <div className="panel demo">
      <p className="lead-in"><b>Turki sends Lama SAR 75.00</b>Now lose the connection and try again.</p>
      <div className="wallets"><div>Turki<b>{money(turki)}</b></div><div>Lama<b>{money(lama)}</b></div></div>
      <div className="journal">
        <div className="hd"><span>Journal, SAR</span><span>Out</span><span>In</span></div>
        <div><span>Turki</span><span>{money(SUM)}</span><span /></div>
        <div><span>Lama</span><span /><span>{money(SUM)}</span></div>
        <div className="sum"><span>Adds up to</span><span /><span>0.00</span></div>
      </div>
      <p className="say" aria-live="polite">{s.retry ? `Same request key as payment ${s.paid}, so you get the saved reply. No money moves.` : `Payment ${s.paid} posted. Both sides are written together or not at all.`}</p>
      <div className="two"><button className="btn solid" type="button" onClick={pay}>New payment</button><button className="btn" type="button" onClick={() => set((p) => ({ ...p, retry: true }))}>Retry the last one</button></div>
    </div>
  );
}
