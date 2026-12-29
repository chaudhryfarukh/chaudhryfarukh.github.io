// Writes the page's HTML into dist/index.html, so the text shows before any script runs and search engines can read it.
import { readFile, rm, writeFile } from "node:fs/promises";
const { render } = await import("../.ssr/entry-server.js");
const file = new URL("../dist/index.html", import.meta.url);
let html = await readFile(file, "utf8");
// Chat apps only show the share image when its address is complete. The GitHub workflow sets SITE_URL.
if (process.env.SITE_URL) html = html.replace('content="./og.png"', `content="${process.env.SITE_URL.replace(/\/$/, "")}/og.png"`);
if (!html.includes("<!--app-->")) throw new Error("dist/index.html has no <!--app--> marker");
await writeFile(file, html.replace("<!--app-->", () => render()));
await rm(new URL("../.ssr", import.meta.url), { recursive: true });
console.log("Prerendered dist/index.html");
