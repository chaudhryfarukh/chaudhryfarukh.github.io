import type { ReactNode } from "react";
import type { ShapeName } from "../stage/shapes";
import { Clerk } from "../demos/Clerk";
import { Ledger } from "../demos/Ledger";
import { Mawid } from "../demos/Mawid";
import { Release } from "../demos/Release";
import { Sanad } from "../demos/Sanad";
import { Yardstick } from "../demos/Yardstick";
import { contact } from "../config";

export interface Shot { src: string; caption: string; tall?: boolean }
interface Project { id: string; ar?: string; shape: ShapeName; tag: string; text: string; extra?: ReactNode; stack: string[]; shots?: [label: string, shot: Shot][]; demo: ReactNode }

const projects: Project[] = [
  { id: "sanad", ar: "سند", shape: "document", tag: "Document search that shows its source", demo: <Sanad />,
    text: "Ask in Arabic or English and get an answer that cites the file and page, even when the document is in the other language. If nothing supports an answer, it says so.",
    extra: <div className="bars"><p>Right passage ranked first, <span className="nb">cross-language</span> questions</p><div><span>First version</span><i><u style={{ width: "5%" }} /></i><b>5%</b></div><div><span>Now</span><i><u className="hot" style={{ width: "89%" }} /></i><b>89%</b></div><small>From a 54-question test set over four sample policies.</small></div>,
    stack: ["Python", "FastAPI", "SQLite", "BM25 and embeddings", "Claude API", "Docker"],
    shots: [["Real screenshot", { src: "./img/sanad.webp", caption: "sanad answering an Arabic question, with the cited passage open below the answer." }]] },
  { id: "clerk", shape: "shield", tag: "An AI agent that can't pay the same invoice twice", demo: <Clerk />,
    text: "It reads invoices and support tickets and works through ten tools. The payment rules are ordinary code outside the model, so no document can talk the agent past them. Risky payments wait for a person.",
    extra: <p className="figure"><b>23 of 23</b>labelled test cases pass end to end, using a scripted <span className="nb">stand-in</span> for the model. Every step and its cost is logged.</p>,
    stack: ["TypeScript", "Node.js", "Fastify", "SQLite", "Claude API"],
    shots: [["Real screenshot", { src: "./img/clerk.webp", caption: "clerk's review screen: a payment is on hold because the vendor's bank details changed six days earlier." }]] },
  { id: "mawid", ar: "موعد", shape: "calendar", tag: "Booking that never gives one slot to two people", demo: <Mawid />,
    text: "A clinic booking app in Arabic and English. Patients book without an account and staff run the day from a calendar. The database itself refuses overlapping appointments, and slots stay correct when the clocks change.",
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Tailwind CSS", "Playwright"],
    shots: [["Booking page", { src: "./img/mawid-phone.webp", caption: "mawid's Arabic booking page on a phone.", tall: true }], ["Staff calendar", { src: "./img/mawid-calendar.webp", caption: "mawid's staff calendar for a demo clinic, one column per practitioner." }]] },
  { id: "yardstick", shape: "bell", tag: "Tells you if an AI change really made things worse", demo: <Yardstick />,
    text: "Runs prompt tests across models and fails a pull request only when the drop is statistically significant, so a team stops arguing about noise.",
    stack: ["Python", "GitHub Actions", "pytest", "Claude and OpenAI-compatible APIs"],
    shots: [["Sample report", { src: "./img/yardstick.webp", caption: "yardstick's HTML report, made with simulated model output." }]] },
  { id: "ledgerflow", shape: "scale", tag: "A payments ledger where every movement adds up to zero", demo: <Ledger />,
    text: "Handles deposits, transfers, holds and refunds. Retrying a request never moves money twice.",
    extra: <p className="figure"><b>1,200 to 1,650</b>transfers a second on 4 vCPUs in load tests.</p>,
    stack: ["Go", "PostgreSQL", "Prometheus", "OpenAPI", "Docker"] },
  { id: "platform-gitops", shape: "helm", tag: "Releases that stop themselves when something is off", demo: <Release />,
    text: "An AWS platform written as code: network, Kubernetes and database, with releases checked against live error and speed metrics, alerts, runbooks and signed images.",
    stack: ["Terraform", "Kubernetes", "Helm", "Argo CD", "Prometheus", "AWS"] },
];

export function Work({ show }: { show: (s: Shot) => void }) {
  return (
    <section id="work" className="wrap work">
      <div className="head">
        <h2>Six projects you can try right here</h2>
        <p>Each one is open source. The panels are small browser versions of how the real code behaves, using its own sample data.</p>
      </div>
      {projects.map((p) => (
        <article key={p.id} id={p.id} className="case">
          <div className="about">
            <div className="shape" data-shape={p.shape} />
            <h3>{p.id}{p.ar && <span lang="ar" dir="rtl">{p.ar}</span>}</h3>
            <p className="tag">{p.tag}</p>
            <p>{p.text}</p>
            {p.extra}
            <ul className="stack" aria-label="Built with">{p.stack.map((t) => <li key={t}>{t}</li>)}</ul>
            <p className="links"><a href={`${contact.github}/${p.id}`} target="_blank" rel="noopener">Code on GitHub</a>{p.shots?.map(([label, s]) => <button key={label} type="button" onClick={() => show(s)}>{label}</button>)}</p>
          </div>
          {p.demo}
        </article>
      ))}
      <p className="also">Also on GitHub: <a href={contact.github + "/spendwise"} target="_blank" rel="noopener">spendwise</a>, a command-line expense tracker with multi-currency budgets and bank CSV import, in Python and SQLite.</p>
    </section>
  );
}
