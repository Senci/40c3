// Post-build: static extras next to the site. Usage: bun scripts/site-assets.ts [outDir]
import { cp, mkdir } from "node:fs/promises";
const out = process.argv[2] ?? "site-dist";
await cp("example.html", `${out}/example.html`);
// GitHub Pages 404: self-contained (inline CSS, <base href="/40c3/">), so it is
// copied verbatim instead of going through Vite's relative-base rewriting.
await cp("404.html", `${out}/404.html`);
await mkdir(`${out}/skills/40c3-design`, { recursive: true });
await cp("skills/40c3-design/assets", `${out}/skills/40c3-design/assets`, {
  recursive: true,
});
await cp("licenses", `${out}/licenses`, { recursive: true });
