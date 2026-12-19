import { lazy, Suspense, useEffect, useState } from "react";
import { notePage, useRoute, type PageId } from "./router";
import { applyLang, useLang, useSiteCopy } from "./i18n";
import { useTheme } from "./theme";
import { DontPress, type Layout } from "./shell/dont-press";
import { Footer } from "./shell/footer";
import { Header, type PageLoaders } from "./shell/header";
import { useHeartOfGold } from "./shell/heart-of-gold";
import { PageError, PageLoading } from "./shell/loading";
import { MotionSlot } from "./shell/motion-slot";
import { openInGenerator } from "./shell/hero-citizen";
import { CitizenCrowd, LocaleProvider } from "../src";

// Each page is its own chunk: the kit never downloads gifenc or screenshots.
const load: PageLoaders = {
  kit: () => import("./pages/kit/kit"),
  generator: () => import("./pages/generator/generator"),
  desktop: () => import("./pages/desktop/desktop"),
};
const Kit = lazy(() => import("./pages/kit/kit"));
const Generator = lazy(() => import("./pages/generator/generator"));
const Desktop = lazy(() => import("./pages/desktop/desktop"));

/** `<html lang>`, the title and the meta description follow the page and language. */
function usePageMeta(page: PageId) {
  const lang = useLang();
  const meta = useSiteCopy().pages[page];
  useEffect(() => {
    applyLang(lang);
    document.title = meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", meta.description);
  }, [lang, meta]);
}

export function App() {
  const route = useRoute();
  const [theme, setTheme] = useTheme();
  const heartOfGold = useHeartOfGold();
  const lang = useLang();
  const t = useSiteCopy().shell;
  const [layout, setLayout] = useState<Layout>("normal");
  notePage(route.page);
  usePageMeta(route.page);
  return (
    <LocaleProvider locale={lang}>
      <div
        className={heartOfGold ? "c40 app heart-of-gold" : "c40 app"}
        data-theme={theme}
        data-layout={layout}
      >
        <Header
          page={route.page}
          theme={theme}
          onTheme={setTheme}
          preload={load}
          heartOfGold={heartOfGold}
        />
        <main id="main" tabIndex={-1}>
          <PageError key={route.page}>
            <Suspense fallback={<PageLoading />}>
              {route.page === "generator" ? (
                <Generator />
              ) : route.page === "desktop" ? (
                <Desktop />
              ) : (
                <Kit theme={theme} section={route.section} />
              )}
            </Suspense>
          </PageError>
        </main>
        <MotionSlot name="crowd" label={t.crowd.slot}>
          {({ paused }) => (
            <CitizenCrowd
              paused={paused}
              label={t.crowd.label}
              onSelect={openInGenerator}
            />
          )}
        </MotionSlot>
        <Footer page={route.page} />
        <DontPress layout={layout} onLayout={setLayout} />
      </div>
    </LocaleProvider>
  );
}
