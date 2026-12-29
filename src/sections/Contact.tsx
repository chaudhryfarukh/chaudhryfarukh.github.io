import { useRef, useState } from "react";
import { contact } from "../config";
import { services } from "../data";
import { Choice } from "../demos/ui";
import type { BriefTools } from "../useBrief";

const WHEN = ["As soon as possible", "Within a month", "In one to three months", "Later than that"];
const BUDGET = ["Under $2,000", "$2,000 to $5,000", "$5,000 to $15,000", "Over $15,000", "Monthly or hourly"];
const e = encodeURIComponent;

export function Contact({ b }: { b: BriefTools }) {
  const { brief, change, toggle, text, subject } = b;
  const letter = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState<"" | "brief" | "email" | "blocked">("");
  const [silent, setSilent] = useState(false);

  const copy = async (what: "brief" | "email") => {
    try { await navigator.clipboard.writeText(what === "brief" ? text : contact.email); setCopied(what); setTimeout(() => setCopied(""), 1800); }
    catch { if (letter.current) getSelection()?.selectAllChildren(letter.current); setCopied("blocked"); }
  };

  // Browsers don't say when an email link goes nowhere. If the page still has focus, probably nothing opened.
  const checkOpened = () => { setSilent(false); setTimeout(() => { if (document.hasFocus()) setSilent(true); }, 1500); };
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${e(contact.email)}&su=${e(subject)}&body=${e(text)}`;

  return (
    <section id="contact" className="wrap contact">
      <div className="head">
        <h2>Tell me what you need built</h2>
        <p>Fill in what you know. Your brief writes itself as you go, ready to send.</p>
        <p className="address"><a href={"mailto:" + contact.email}>{contact.email}</a><button type="button" className="btn" onClick={() => copy("email")}>{copied === "email" ? "Copied" : "Copy email"}</button></p>
        <div className="shape" data-shape="plane" />
      </div>
      <form className="panel" onSubmit={(ev) => ev.preventDefault()}>
        <fieldset><legend>What it involves</legend><div className="chips">{services.map((s) => <Choice key={s.id} on={brief.chosen.includes(s.id)} onPick={() => toggle(s.id)}>{s.brief}</Choice>)}</div></fieldset>
        <label htmlFor="b-what">The problem, in your words</label>
        <textarea id="b-what" rows={4} value={brief.what} onChange={(ev) => change({ what: ev.target.value })} placeholder="Our team copies 200 supplier invoices a week into the accounts system by hand." />
        <div className="pair">
          <div><label htmlFor="b-when">When you need it</label><select id="b-when" value={brief.when} onChange={(ev) => change({ when: ev.target.value })}><option value="">Not sure yet</option>{WHEN.map((o) => <option key={o}>{o}</option>)}</select></div>
          <div><label htmlFor="b-budget">Budget</label><select id="b-budget" value={brief.budget} onChange={(ev) => change({ budget: ev.target.value })}><option value="">Not sure yet</option>{BUDGET.map((o) => <option key={o}>{o}</option>)}</select></div>
        </div>
        <div className="pair">
          <div><label htmlFor="b-name">Your name</label><input id="b-name" autoComplete="name" value={brief.name} onChange={(ev) => change({ name: ev.target.value })} /></div>
          <div><label htmlFor="b-reach">How to reach you</label><input id="b-reach" autoComplete="email" placeholder="Email or phone" value={brief.reach} onChange={(ev) => change({ reach: ev.target.value })} /></div>
        </div>
      </form>
      <div className="letter">
        <pre ref={letter}>{text}</pre>
        <div className="two">
          <a className="btn dark" href={gmail} target="_blank" rel="noopener">Send with Gmail</a>
          <a className="btn" href={`mailto:${contact.email}?subject=${e(subject)}&body=${e(text)}`} onClick={checkOpened}>Use my email app</a>
          {contact.whatsapp && <a className="btn" href={`https://wa.me/${contact.whatsapp}?text=${e(text)}`} target="_blank" rel="noopener">Send on WhatsApp</a>}
          {contact.calendar && <a className="btn" href={contact.calendar} target="_blank" rel="noopener">Book a call</a>}
          <button type="button" className="btn" onClick={() => copy("brief")}>{copied === "brief" ? "Copied" : "Copy the brief"}</button>
        </div>
        <small aria-live="polite">{copied === "blocked" ? "Your browser blocked copying. The text is selected, so press Ctrl+C or Cmd+C."
          : silent ? <b>If your email app didn't open, use Gmail, or copy the brief and send it to {contact.email}.</b>
          : `Your brief opens as a new email to ${contact.email}. Press Send there and it's on its way.`}</small>
      </div>
    </section>
  );
}
