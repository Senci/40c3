import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: {
    outDir: "site-dist",
    assetsInlineLimit: 0,
    rolldownOptions: {
      input: {
        main: "index.html",
        desktop: "desktop.html",
        consumer: "consumer.html",
        generator: "generator.html",
      },
    },
  },
  server: { host: "127.0.0.1" },
});
