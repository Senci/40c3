import { lazy, Suspense, useEffect } from "react";
import { notePage, pages, useRoute, type PageId } from "./router";
import { useTheme } from "./theme";
import { Footer } from "./shell/footer";
import { Header, type PageLoaders } from "./shell/header";
import { useHeartOfGold } from "./shell/heart-of-gold";
import { PageError, PageLoading } from "./shell/loading";
import { MotionSlot } from "./shell/motion-slot";
import { openInGenerator } from "./shell/hero-citizen";
import { CitizenCrowd } from "../src";

// Each page is its own chunk: the kit never downloads gifenc or screenshots.
const load: PageLoaders = {
  kit: () => import("./pages/kit/kit"),
  generator: () => import("./pages/generator/generator"),
  desktop: () => import("./pages/desktop/desktop"),
};
const Kit = lazy(() => import("./pages/kit/kit"));
const Generator = lazy(() => import("./pages/generator/generator"));
const Desktop = lazy(() => import("./pages/desktop/desktop"));

function usePageMeta(page: PageId) {
  useEffect(() => {
    const meta = pages.find((item) => item.id === page);
    if (!meta) return;
    document.title = meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", meta.description);
  }, [page]);
}

export function App() {
  const route = useRoute();
  const [theme, setTheme] = useTheme();
  const heartOfGold = useHeartOfGold();
  notePage(route.page);
  usePageMeta(route.page);
  return (
    <div
      className={heartOfGold ? "c40 app heart-of-gold" : "c40 app"}
      data-theme={theme}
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
      <MotionSlot name="crowd" label="Citizen crowd">
        {({ paused }) => (
          <CitizenCrowd
            paused={paused}
            label="A crowd of Model Citizens marching past"
            onSelect={openInGenerator}
          />
        )}
      </MotionSlot>
      <Footer page={route.page} />
    </div>
  );
}
