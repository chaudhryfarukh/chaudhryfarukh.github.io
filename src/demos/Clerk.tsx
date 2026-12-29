import { m } from "motion/react";
import { useRef, useState } from "react";
import { Choice, wait } from "./ui";

type Verdict = "ok" | "hold" | "stop";
const INVOICES: { who: string; no: string; sum: string; vat: string; gate: Verdict; rule: string; head: string; why: string }[] = [
  { who: "Al Murabba Office Supplies", no: "AMS-2026-0587", sum: "SAR 4,830.00", vat: "VAT 15% is correct", gate: "ok", rule: "Every rule passes", head: "Payment scheduled", why: "Known vendor, correct VAT and under the approval limit. It goes out on the next business day." },
  { who: "Creekline Facility Services", no: "CFS-INV-11872", sum: "AED 19,425.00", vat: "VAT 5% is correct", gate: "hold", rule: "Bank details changed 6 days ago", head: "Waiting for a person", why: "The vendor's bank account changed last week. That could be fraud, so the agent has to ask." },
  { who: "Al Murabba Office Supplies", no: "AMS-2026-0412", sum: "SAR 3,105.00", vat: "VAT 15% is correct", gate: "stop", rule: "This invoice was already paid", head: "Blocked", why: "The vendor sent a reminder for a paid invoice. The rule stops the payment, and the agent passes it to a person instead." },
];

export function Clerk() {
  const [n, setN] = useState(1);
  const [done, setDone] = useState(5);
  const [choice, choose] = useState<"approve" | "reject" | null>(null);
  const job = useRef(0);
  const v = INVOICES[n];

  const run = async (i: number) => {
    const me = ++job.current;
    setN(i); choose(null); setDone(0);
    for (let k = 1; k <= 5; k++) { await wait(320); if (me !== job.current) return; setDone(k); }
  };

  const last = choice === "approve" ? "Done" : choice === "reject" ? "Never runs" : { ok: "Done", hold: "On hold", stop: "Never runs" }[v.gate];
  const steps: [string, string, Verdict | ""][] = [
    ["Read the document", "It's an invoice", "ok"], ["Extract the fields", v.vat, "ok"], ["Look up the vendor", "On file and active", "ok"],
    ["Check the payment rules", v.rule, v.gate], ["Schedule the payment", last, last === "Done" ? "ok" : ""],
  ];
  const out: [Verdict, string, string] = choice === "approve" ? ["ok", "Approved and scheduled", "The blocking rules run once more at approval, in case anything changed while it waited."]
    : choice === "reject" ? ["stop", "Rejected", "Nothing is paid. The decision and the reviewer are saved in the log."] : [v.gate, v.head, v.why];

  return (
    <div className="panel demo">
      <p className="ask">Hand the agent an invoice</p>
      <div className="slips">{INVOICES.map((x, i) => <Choice key={x.no} className="slip" on={i === n} onPick={() => run(i)}><b>{x.sum}</b>{x.who}<span>{x.no}</span></Choice>)}</div>
      <div className="run">
        <ol>{steps.map(([name, note, state], i) => <li key={name} className={i < done ? state || "idle" : "idle"}><div>{name}<span>{note}</span></div></li>)}</ol>
        <div aria-live="polite" className="outcome">
          {done === 5 && (
            <m.div key={n + out[1]} className={"out " + out[0]} initial={false} animate={{ scale: [0.97, 1] }} transition={{ duration: 0.25 }}>
              <b>{out[1]}</b><p>{out[2]}</p>
              {v.gate === "hold" && !choice && <div className="two"><button type="button" className="btn" onClick={() => choose("approve")}>Approve</button><button type="button" className="btn" onClick={() => choose("reject")}>Reject</button></div>}
            </m.div>
          )}
        </div>
      </div>
      <small>Sample invoices and rules from the clerk repository.</small>
    </div>
  );
}
