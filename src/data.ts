export const services = [
  { id: "agents", glyph: "agent", brief: "AI agents and automation", title: "AI agents and automation", wide: true,
    text: "Invoices, tickets and inboxes handled by an agent that asks before it does anything risky.",
    gets: ["An agent connected to the tools you already use, through APIs or MCP", "Approval rules in code, not in a prompt", "A log of every step and what it cost"],
    proof: ["See it work in ", "clerk"] },
  { id: "documents", glyph: "search", brief: "Search and chat over your documents", title: "Search and chat over your documents",
    text: "Your team asks a contract, policy or manual a question and sees the page the answer came from.",
    gets: ["PDF, Word and text files, in English, Arabic or both", "Page citations, and a clear \"not found\"", "Accuracy measured on your own questions"],
    proof: ["See it work in ", "sanad"] },
  { id: "apps", glyph: "app", brief: "Web app or SaaS product", title: "Web apps and SaaS products",
    text: "A first version your customers can sign in to and use, built so the second version doesn't need a rewrite.",
    gets: ["React or Next.js front end, Python or Node.js back end", "Accounts, admin screens, bookings and dashboards", "Right-to-left Arabic done properly"],
    proof: ["See it work in ", "mawid"] },
  { id: "rescue", glyph: "rescue", brief: "Rescue an AI-built prototype", title: "Rescue for AI-built prototypes",
    text: "Your Lovable, Bolt or Cursor app works in the demo and falls over with real users.",
    gets: ["A review of security, data access and code, ranked by risk", "Fixes with tests, so they stay fixed", "Hosting, backups and a release process"],
    proof: ["Tested the way mawid is: ", "mawid"] },
  { id: "testing", glyph: "test", brief: "AI testing and cost control", title: "AI testing and cost control",
    text: "You already have an AI feature and need to know if it's accurate, and why the bill is growing.",
    gets: ["A test set made from your real cases", "Accuracy and cost compared across models", "A check that blocks changes that make it worse"],
    proof: ["See it work in ", "yardstick"] },
  { id: "payments", glyph: "pay", brief: "API or payments back end", title: "APIs and payment back ends",
    text: "The part customers never see, where a mistake costs real money.",
    gets: ["REST APIs in FastAPI, Django, Node.js or Spring Boot", "Payments, wallets and holds that survive retries", "Integrations with your existing systems"],
    proof: ["See it work in ", "ledgerflow"] },
  { id: "cloud", glyph: "cloud", brief: "Cloud and DevOps setup", title: "Cloud and DevOps", wide: true,
    text: "Releases you can do on a Tuesday afternoon without holding your breath.",
    gets: ["AWS set up as code with Terraform, Docker and Kubernetes", "Automatic build, test and release", "Monitoring, with alerts only when someone needs to act"],
    proof: ["See it work in ", "platform-gitops"] },
] as const;

/** Where each tool was used: jobs from the CV, projects from their repositories. */
export const places = {
  zodev: { name: "zoDev", kind: "job", note: "Full-stack engineer since 2023" },
  contrarian: { name: "Contrarian Thinking", kind: "job", note: "Software engineer, 2022 to 2023" },
  nexum: { name: "Nexum Technologies", kind: "job", note: "Intern, then associate, 2020 to 2022" },
  sanad: { name: "sanad", kind: "project", note: "Document search" },
  clerk: { name: "clerk", kind: "project", note: "AI agent" },
  mawid: { name: "mawid", kind: "project", note: "Clinic booking" },
  yardstick: { name: "yardstick", kind: "project", note: "AI testing" },
  ledgerflow: { name: "ledgerflow", kind: "project", note: "Payments ledger" },
  gitops: { name: "platform-gitops", kind: "project", note: "Cloud platform" },
  spendwise: { name: "spendwise", kind: "project", note: "Expense tracker" },
} as const;
export type PlaceId = keyof typeof places;

export const tools: Record<string, Record<string, PlaceId[]>> = {
  "AI": {
    "AI agents": ["zodev", "clerk"], "RAG": ["zodev", "sanad"], "LLM APIs": ["zodev", "sanad", "clerk", "yardstick"], "LangChain": ["zodev"],
    "LLM evaluation": ["zodev", "yardstick"], "pgvector": ["zodev"], "Claude Code": ["zodev"], "GitHub Copilot": ["zodev"],
  },
  "Front end": {
    "React": ["zodev", "contrarian", "nexum", "mawid"], "Next.js": ["zodev", "mawid"], "TypeScript": ["zodev", "contrarian", "clerk", "mawid"], "JavaScript": ["contrarian", "nexum"],
    "Tailwind CSS": ["mawid"], "Playwright": ["mawid"],
  },
  "Back end": {
    "Python": ["zodev", "contrarian", "nexum", "sanad", "yardstick", "spendwise"], "FastAPI": ["zodev", "contrarian", "sanad"], "Django": ["contrarian", "nexum"],
    "Node.js": ["contrarian", "nexum", "clerk"], "Go": ["ledgerflow"], "Java, Spring Boot": ["zodev"], "PHP, Laravel": ["nexum"], "pytest": ["nexum", "yardstick", "sanad", "spendwise"],
  },
  "Data": {
    "PostgreSQL": ["zodev", "contrarian", "nexum", "mawid", "ledgerflow"], "Redis": ["zodev"], "SQLite": ["sanad", "clerk", "spendwise"],
  },
  "Cloud": {
    "AWS": ["zodev", "gitops"], "Docker": ["zodev", "contrarian", "nexum", "sanad", "clerk", "mawid", "ledgerflow"], "Kubernetes": ["zodev", "gitops"], "Terraform": ["zodev", "gitops"],
    "Helm": ["gitops"], "Argo CD": ["gitops"], "Prometheus": ["ledgerflow", "gitops"], "GitHub Actions": ["sanad", "clerk", "mawid", "yardstick", "ledgerflow", "gitops", "spendwise"],
  },
};
