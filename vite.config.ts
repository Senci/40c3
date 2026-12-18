import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    outDir: "site-dist",
    assetsInlineLimit: 0,
    rolldownOptions: {
      input: {
        // the one-page site (kit, generator, desktop theme as hash routes)
        main: "index.html",
        // tiny redirects that keep old links and shared citizens working
        generator: "generator.html",
        desktop: "desktop.html",
        // imports the built package, for tests/browser and scripts/consumer.ts
        consumer: "consumer.html",
      },
    },
  },
  server: { host: "127.0.0.1" },
});
