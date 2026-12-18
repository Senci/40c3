import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles.css";
import "./styles/base.css";
import "./styles/shell.css";
import { App } from "./app";
import { handleInPageLinks, upgradeLegacyHash } from "./router";
import { registerServiceWorker } from "./pwa";
import { installConsole } from "./console";

upgradeLegacyHash();
handleInPageLinks();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
registerServiceWorker();
installConsole();
