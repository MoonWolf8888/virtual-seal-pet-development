import { useEffect, useState } from "react";
import Roam from "../components/Roam";
import SpeechBubble from "../components/SpeechBubble";
import { World } from "../pet/world";

/**
 * Rendered in the transparent, always-on-top Electron overlay window
 * (the real "Desktop Goose" mode). It runs its own tiny simulation so the
 * roaming pet is launched and walks across the whole screen, then draws it.
 * The rest of the desktop shows through; only the pet catches the mouse.
 */
export default function DesktopOverlay() {
  const [world] = useState(() => new World());

  useEffect(() => {
    document.documentElement.classList.add("overlay-mode");
    document.body.classList.add("overlay-mode");

    // The overlay has no <Cube>, so it must drive the World itself — otherwise
    // the pet is never launched and the overlay stays empty.
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      world.update(dt);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // If the main window changes pets/settings, pick up the shared save.
    const onStorage = (e: StorageEvent) => {
      if (e.key === "seal-cube-v1") window.location.reload();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("storage", onStorage);
    };
  }, [world]);

  return (
    <div className="desktop-overlay-root">
      <Roam world={world} isDesktop onChange={() => {}} />
      <SpeechBubble world={world} />
    </div>
  );
}
