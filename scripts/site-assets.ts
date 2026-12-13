import { cp, mkdir } from "node:fs/promises";
await cp("example.html", "site-dist/example.html");
await mkdir("site-dist/skills/40c3-design", { recursive: true });
await cp("skills/40c3-design/assets", "site-dist/skills/40c3-design/assets", {
  recursive: true,
});
await cp("licenses", "site-dist/licenses", { recursive: true });
