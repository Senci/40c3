import "./prepare";
import { cp, mkdir, rm } from "node:fs/promises";
await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
const result = await Bun.build({
  entrypoints: ["src/index.tsx"],
  outdir: "dist",
  target: "browser",
  format: "esm",
  external: ["react", "react/jsx-runtime"],
  minify: false,
  jsx: { runtime: "automatic", development: false },
});
if (!result.success)
  throw new AggregateError(result.logs, "Library build failed");
await cp("src/assets", "dist/assets", { recursive: true });
await cp("src/styles.css", "dist/styles.css");
await cp("licenses", "dist/licenses", { recursive: true });
await cp("design-assets/README.md", "dist/licenses/40c3-assets.md");
const types = Bun.spawn(["bunx", "tsc", "-p", "tsconfig.lib.json"], {
  stdout: "inherit",
  stderr: "inherit",
});
if (await types.exited) throw new Error("Declarations failed");
