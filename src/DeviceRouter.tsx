import { useEffect, useState } from "react";
import App from "./App";
import OpeningScreen from "./components/OpeningScreen";
import MobileApp from "./mobile/MobileApp";

/**
 * Chooses the interface for the current device and manages the initial opening boot animation.
 * - `?ui=mobile` / `?ui=desktop` overrides detection.
 * - `?skipIntro=1` bypasses the opening screen (handy for rapid testing/development).
 */
function detectMobile(): boolean {
  if (typeof window === "undefined") return false;
  const override = new URLSearchParams(window.location.search).get("ui");
  if (override === "mobile") return true;
  if (override === "desktop") return false;
  const ua = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const narrow = window.matchMedia("(max-width: 880px)").matches;
  const touch = coarse || navigator.maxTouchPoints > 0 || "ontouchstart" in window;
  return ua || (narrow && touch);
}

export default function DeviceRouter() {
  const [mobile, setMobile] = useState(detectMobile);
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === "undefined") return false;
    const skip = new URLSearchParams(window.location.search).get("skipIntro");
    return skip !== "1";
  });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 880px), (pointer: coarse)");
    const onChange = () => setMobile(detectMobile());
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Allow replaying the opening animation from the Admin panel anytime
  useEffect(() => {
    const onReplay = () => setShowIntro(true);
    window.addEventListener("seal-replay-intro", onReplay);
    return () => window.removeEventListener("seal-replay-intro", onReplay);
  }, []);

  return (
    <>
      {mobile ? <MobileApp /> : <App />}
      {showIntro && (
        <OpeningScreen
          isMobile={mobile}
          onEnter={() => setShowIntro(false)}
        />
      )}
    </>
  );
}
