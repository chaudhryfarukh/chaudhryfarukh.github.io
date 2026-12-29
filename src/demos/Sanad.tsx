import { AnimatePresence, m } from "motion/react";
import { useState } from "react";
import { Choice } from "./ui";

interface Source { file: string; title: string; hit: string; ar?: boolean }
const hotel: Source = { file: "FIN-POL-004-travel-and-expenses.md", title: "4. Hotels", hit: "Dubai and Abu Dhabi: AED 950 per night" };

// Passages, pages and refusals recorded from sanad running on its own sample policies.
const QA: { q: string; a: string; en?: string; ar?: boolean; source?: Source }[] = [
  { q: "How many days of annual leave do employees get?", a: "21 days a year, rising to 30 after five years of service. The policy is only in Arabic, so sanad quotes the Arabic clause.",
    source: { file: "HR-POL-002-leave-policy-ar.docx", ar: true, title: "المادة الثانية: الإجازة السنوية", hit: "يستحق الموظف إجازة سنوية مدفوعة الأجر مدتها 21 يوماً عن كل سنة خدمة، وتزيد إلى 30 يوماً بعد إتمام خمس سنوات من الخدمة المتصلة في الشركة." } },
  { q: "What is the nightly hotel limit in Dubai?", a: "Dubai and Abu Dhabi: AED 950 per night, excluding VAT, the Tourism Dirham and municipality fees.", source: hotel },
  { q: "ما هو الحد الأقصى لسعر الفندق في دبي؟", ar: true, a: "المقطع ذو الصلة باللغة الإنجليزية:", en: hotel.hit, source: hotel },
  { q: "Can I bring my pet to the office?", a: "I could not find an answer to this in the uploaded documents." },
];
const rtl = (on?: boolean) => (on ? ({ lang: "ar", dir: "rtl" } as const) : {});
const Bars = ({ of }: { of: number[] }) => of.map((w, i) => <i key={i} style={{ width: w + "%" }} />);

export function Sanad() {
  const [n, pick] = useState(0);
  const { q, a, en, ar, source: s } = QA[n];
  return (
    <div className="panel demo">
      <p className="ask">Pick a question</p>
      <div className="chips">{QA.map((x, i) => <Choice key={x.q} on={i === n} onPick={() => pick(i)} {...rtl(x.ar)}>{x.q}</Choice>)}</div>
      <AnimatePresence mode="wait" initial={false}>
        <m.div className="qa" key={n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} aria-live="polite">
          <div className="answer">
            <p className="q" {...rtl(ar)}>{q}</p>
            <p {...rtl(ar)}>{a}{en && <span className="en" lang="en" dir="ltr">{en}</span>}</p>
            <p className="cite">{s ? <><b>1</b>{s.file}, page 1</> : "No source, so no answer"}</p>
          </div>
          <div className={"sheet" + (s ? "" : " none")}>
            <header><span>{s?.file ?? "4 documents searched"}</span><span>{s ? "Page 1" : "0 matches"}</span></header>
            <Bars of={[92, 78]} />
            {s ? <><h4 {...rtl(s.ar)}>{s.title}</h4><mark {...rtl(s.ar)}>{s.hit}</mark><Bars of={[96, 90, 64, 94, 40]} /></> : <Bars of={[96, 60, 88, 94, 70, 90, 45]} />}
          </div>
        </m.div>
      </AnimatePresence>
      <small>Passages and pages come from running sanad on its sample policies for a fictional company. The English summary of the Arabic clause is added here.</small>
    </div>
  );
}
