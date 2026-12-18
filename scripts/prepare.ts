import { cp, mkdir, rm } from "node:fs/promises";
await rm("src/assets", { recursive: true, force: true });
await mkdir("src/assets/official", { recursive: true });
await cp("design-assets/Assets", "src/assets/official/Assets", {
  recursive: true,
});
await mkdir("src/assets/official/Citizen_Creator_Assets", { recursive: true });
for await (const name of new Bun.Glob("*/*.svg").scan(
  "design-assets/Citizen_Creator_Assets",
))
  await cp(
    `design-assets/Citizen_Creator_Assets/${name}`,
    `src/assets/official/Citizen_Creator_Assets/${name}`,
  );
for (const name of [
  "Webbanner_Announcement.svg",
  "Webbanner_Announcement_Lightmode.svg",
  "Webbanner_Announcement_Transparency.svg",
])
  await cp(`design-assets/${name}`, `src/assets/official/${name}`);
await cp("skills/40c3-design/assets/fonts", "src/assets/fonts", {
  recursive: true,
});
