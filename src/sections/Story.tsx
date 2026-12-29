const steps = [
  ["We talk", "You describe the problem and who it's for. I ask questions and tell you if I'm not the right person for it."],
  ["You get a written scope", "What will be built, what won't, what it costs and when you'll have it. Work starts once you agree."],
  ["You see it every week", "A link to the working product, not a status report. Changing your mind early is cheap, so that's when we do it."],
  ["You own it", "Code in your repository, tests, setup notes and hosting in your account, so anyone can carry on from there."],
];
const ways = [
  ["Fixed-scope project", "One clear outcome at an agreed price. Best for a first version, an AI feature or a rescue."],
  ["Ongoing engineer", "A set amount of time each month on your product. Best when the list keeps growing."],
  ["Review by the hour", "Code review, LLM evaluation or AI training data. Best when you need a second pair of eyes."],
];

export function Process() {
  return (
    <section id="process" className="wrap process">
      <div className="head">
        <h2>How a project runs</h2>
        <p>You see working software early and own everything at the end.</p>
      </div>
      <ol className="track">{steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
      <div className="ways">
        <h3>Three ways to work together</h3>
        <dl>{ways.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </div>
    </section>
  );
}

// Position and length on a line that runs from September 2020 to today.
const jobs = [
  { when: "Sep 2023 to now", left: 48, width: 52, role: "Full-Stack Engineer", at: "zoDev", about: "US software studio building web, mobile and AI products",
    did: "React, TypeScript and Next.js apps for startups and enterprises, on Python microservices. AI agents and document search with LangChain and pgvector, with answer quality tested and model cost tracked. Deployed to AWS with Docker, Kubernetes and Terraform." },
  { when: "Mar 2022 to Aug 2023", left: 24, width: 24, role: "Software Engineer", at: "Contrarian Thinking", about: "Media and education company in Austin, Texas",
    did: "Full-stack features with React on the front and Django and FastAPI behind. Built Node.js APIs for the React app and helped move the front end from JavaScript to TypeScript." },
  { when: "Sep 2020 to Feb 2022", left: 0, width: 24, role: "Associate Software Engineer", at: "Nexum Technologies", about: "Agency building web and mobile apps. Joined as an intern, hired after three months",
    did: "Features in Python, Django and React, REST endpoints on PostgreSQL, unit tests in pytest, and fixes in Node.js and Laravel." },
];

export function Experience() {
  return (
    <section id="experience" className="wrap experience">
      <div className="head"><h2>From intern to <span className="nb">full-stack</span> engineer</h2></div>
      {jobs.map((j) => (
        <article key={j.at}>
          <div className="when"><b>{j.when}</b><i><u style={{ left: j.left + "%", width: j.width + "%" }} /></i></div>
          <div><h3>{j.role}, <span className="nb">{j.at}</span></h3><p className="soft">{j.about}</p></div>
          <p>{j.did}</p>
        </article>
      ))}
      <article>
        <div className="when"><b>Education</b></div>
        <div><h3>Bachelor's in Software Engineering</h3></div>
        <p>University of Management and Technology</p>
      </article>
    </section>
  );
}
