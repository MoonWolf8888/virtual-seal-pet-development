import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import DeviceRouter from "./DeviceRouter";
import DesktopOverlay from "./desktop/DesktopOverlay";

// The Electron full-desktop companion overlay loads the same built file with ?overlay=1.
const isDesktopOverlay = new URLSearchParams(window.location.search).get("overlay") === "1";

createRoot(document.getElementById("root")!).render(
  <StrictMode>{isDesktopOverlay ? <DesktopOverlay /> : <DeviceRouter />}</StrictMode>,
);

// Offline support for the installable PWA. Skipped in Electron (file://) and the VS Code panel.
if (
  !isDesktopOverlay &&
  "serviceWorker" in navigator &&
  location.protocol.startsWith("http") &&
  !(window as unknown as { __SEAL_HOST__?: unknown }).__SEAL_HOST__
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
