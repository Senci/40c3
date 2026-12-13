import { cp, mkdir, rm } from "node:fs/promises";
await rm("src/assets", { recursive: true, force: true });
await mkdir("src/assets/official", { recursive: true });
await cp("design-assets/Assets", "src/assets/official/Assets", {
  recursive: true,
});
for (const name of [
  "Webbanner_Announcement.svg",
  "Webbanner_Announcement_Lightmode.svg",
  "Webbanner_Announcement_Transparency.svg",
])
  await cp(`design-assets/${name}`, `src/assets/official/${name}`);
await cp("skills/40c3-design/assets/fonts", "src/assets/fonts", {
  recursive: true,
});
