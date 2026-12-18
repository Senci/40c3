// Post-build: static extras next to the site. Usage: bun scripts/site-assets.ts [outDir]
import { cp, mkdir } from "node:fs/promises";
const out = process.argv[2] ?? "site-dist";
await cp("example.html", `${out}/example.html`);
await mkdir(`${out}/skills/40c3-design`, { recursive: true });
await cp("skills/40c3-design/assets", `${out}/skills/40c3-design/assets`, {
  recursive: true,
});
await cp("licenses", `${out}/licenses`, { recursive: true });
