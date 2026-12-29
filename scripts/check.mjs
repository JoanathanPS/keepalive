// Daily backup check from GitHub Actions. Fails (GitHub emails you) if a project
// does not answer, or if the Cloudflare Worker has not written to it recently.
import { ping, parseProjects } from "../worker/src/ping.js";
const MAX_HOURS = 13; // the Worker runs every 6 hours, so two missed runs
const waitMs = Number(process.env.WAIT_MS ?? 5000);
const results = await Promise.all(parseProjects(process.env.PROJECTS).map((p) => ping(p, { waitMs })));
let bad = 0;
for (const r of results) {
  if (!r.ok) { bad++; console.log(`::error::${r.name}: ${r.error}. It may be paused.`); }
  else if (r.ageHours > MAX_HOURS) { bad++; console.log(`::error::${r.name}: last write was ${r.ageHours.toFixed(1)} hours ago. The Cloudflare Worker may have stopped.`); }
  else console.log(`OK ${r.name}: last write ${r.ageHours.toFixed(1)} hours ago`);
}
process.exit(bad ? 1 : 0);
