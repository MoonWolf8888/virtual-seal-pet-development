import { useEffect, useRef, useState } from "react";
import { C, Raster, rgb } from "../pet/raster";
import { drawSeal, type SealPose } from "../pet/seal";
import { sfx, unlockAudio } from "../pet/sound";

interface Props {
  onEnter: () => void;
  isMobile?: boolean;
}

const BOOT_STEPS = [
  { at: 0, text: "Powering acrylic console..." },
  { at: 24, text: "Warming habitat waters..." },
  { at: 50, text: "Synchronizing companion souls..." },
  { at: 76, text: "Polishing glass display..." },
  { at: 96, text: "Companion is awake and ready!" },
];

export default function OpeningScreen({ onEnter, isMobile = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [stepText, setStepText] = useState(BOOT_STEPS[0].text);

  const enteredRef = useRef(false);

  const handleEnter = () => {
    if (enteredRef.current) return;
    enteredRef.current = true;
    unlockAudio();
    sfx.bootChime();
    setExiting(true);
    setTimeout(() => {
      onEnter();
    }, 450);
  };

  // Keyboard shortcut: Space or Enter dives in immediately
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Progress ticker: completes in ~1.8 seconds smoothly
  useEffect(() => {
    const start = performance.now();
    const duration = 1800; // 1.8 seconds
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(100, (elapsed / duration) * 100);
      setProgress(p);

      // Find current step text
      for (let i = BOOT_STEPS.length - 1; i >= 0; i--) {
        if (p >= BOOT_STEPS[i].at) {
          setStepText(BOOT_STEPS[i].text);
          break;
        }
      }

      if (p < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        setReady(true);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Mini Pixel Tank Canvas Animation (Seal swimming, flipping, blowing bubbles)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const W = 112;
    const H = 112;
    canvas.width = W;
    canvas.height = H;
    const raster = new Raster(ctx, W, H);

    const bubbles: { x: number; y: number; r: number; v: number; t: number }[] = [
      { x: 28, y: 80, r: 1.8, v: 14, t: 0.5 },
      { x: 84, y: 92, r: 1.4, v: 16, t: 1.2 },
      { x: 56, y: 104, r: 2.2, v: 12, t: 2.1 },
    ];

    let frame = 0;
    const startTime = performance.now();

    const loop = (now: number) => {
      const time = (now - startTime) / 1000;
      raster.clear();

      // Deep water gradient fill
      const skyCol = rgb("#0a1232");
      const waterCol = rgb("#102048");
      const deepCol = rgb("#182b5c");
      for (let y = 0; y < H; y++) {
        const c = y < 14 ? skyCol : y < 65 ? waterCol : deepCol;
        for (let x = 0; x < W; x++) {
          raster.px(x, y, c);
        }
      }

      // Waterline shimmer
      for (let x = 0; x < W; x++) {
        const wy = 14 + Math.sin(x * 0.22 + time * 3) * 0.8;
        raster.px(x, wy, C.dim);
        if (Math.sin(x * 0.35 + time * 2) > 0.4) {
          raster.px(x, wy + 1, C.cyan);
        }
      }

      // Rising bubbles
      for (const b of bubbles) {
        b.y -= b.v * 0.016;
        b.x += Math.sin(time * 3 + b.t) * 0.25;
        if (b.y < 16) {
          b.y = H - 8;
          b.x = 24 + ((b.x * 17) % (W - 48));
        }
        raster.ring(b.x, b.y, b.r, C.blue, 1);
        raster.px(b.x - 0.5, b.y - 0.5, C.light);
      }

      // Swaying seaweed on the floor
      const weeds = [
        { x: 22, h: 22 },
        { x: 25, h: 16 },
        { x: 88, h: 24 },
        { x: 91, h: 18 },
      ];
      for (const w of weeds) {
        for (let i = 0; i < w.h; i++) {
          const sx = w.x + Math.sin(time * 2.2 + w.x * 0.1 - i * 0.2) * (i / w.h) * 2.2;
          raster.px(sx, H - 2 - i, C.teal);
        }
      }

      // Animated baby seal doing a joyful loop
      const spinTime = (time % 3.6) / 3.6;
      const isSpinning = spinTime > 0.45 && spinTime < 0.85;
      const spinNorm = isSpinning ? (spinTime - 0.45) / 0.4 : 0;
      const spinAngle = isSpinning ? spinNorm * Math.PI * 2 : 0;

      const sealX = W / 2 + Math.sin(time * 1.8) * 14;
      const sealY = H / 2 + 2 + Math.sin(time * 2.6) * 5;
      const angle = isSpinning ? spinAngle : Math.sin(time * 1.8) * 0.22;

      const pose: SealPose = {
        x: sealX,
        y: sealY,
        angle,
        facing: Math.cos(time * 1.8) >= 0 ? 1 : -1,
        scale: 0.95,
        phase: time * 3.5,
        wiggle: 2.2,
        eyes: isSpinning || ready ? "happy" : "open",
        mouthOpen: Math.sin(time * 4) > 0.6,
        clap: ready ? 1 : 0,
      };

      drawSeal(raster, pose, {
        crown: true,
      });

      // Sparkles around the seal when ready
      if (ready) {
        for (let i = 0; i < 4; i++) {
          const spX = sealX + Math.sin(time * 4 + i * 1.5) * 28;
          const spY = sealY + Math.cos(time * 4 + i * 1.5) * 20;
          raster.px(spX, spY, C.white);
          raster.px(spX - 1, spY, C.light);
          raster.px(spX + 1, spY, C.light);
          raster.px(spX, spY - 1, C.light);
          raster.px(spX, spY + 1, C.light);
        }
      }

      ctx.putImageData(raster.image, 0, 0);
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Seal Cube Companion Startup"
      onClick={handleEnter}
      className={`opening-screen fixed inset-0 z-50 flex flex-col items-center justify-center p-4 transition-all duration-400 select-none ${
        exiting ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
    >
      {/* Skip button in top corner */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleEnter();
        }}
        className="pixel-font absolute top-4 right-4 z-20 rounded-full border border-cyan-400/25 bg-slate-950/60 px-3 py-1.5 text-[11px] text-cyan-200/80 transition hover:border-cyan-300 hover:bg-cyan-950/40 hover:text-cyan-100"
        title="Skip intro"
      >
        ✕ Skip
      </button>

      {/* Main Console Chassis */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="pixel-font tank-console flex w-full max-w-sm flex-col items-center p-6 text-center shadow-[0_0_50px_rgba(63,210,255,0.25)] relative overflow-hidden"
      >
        {/* Retro Subdued CRT Scanline Texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(rgba(18, 30, 70, 0.4) 50%, rgba(5, 10, 30, 0.8) 50%)",
            backgroundSize: "100% 4px",
          }}
          aria-hidden
        />

        {/* Title & OS Identifier */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-0.5 text-[10px] tracking-widest text-cyan-200 uppercase shadow-[0_0_10px_rgba(63,210,255,0.2)]">
            <span>✨ Companion OS v1.1.0</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-widest text-cyan-100 drop-shadow-[0_0_12px_rgba(63,210,255,0.5)]">
            SEAL CUBE
          </h1>
          <p className="text-[11px] tracking-wider text-cyan-200/70">
            DESKTOP ANIMAL COMPANION
          </p>
        </div>

        {/* Acrylic Tank Boot Screen with glowing bezel */}
        <div className="relative z-10 my-4.5 rounded-2xl border-2 border-cyan-300/40 bg-slate-950 p-2 shadow-[0_0_24px_rgba(63,210,255,0.3)]">
          <canvas
            ref={canvasRef}
            className="block rounded-xl image-render-pixel"
            style={{
              width: isMobile ? 120 : 140,
              height: isMobile ? 120 : 140,
              imageRendering: "pixelated",
            }}
            aria-label="Boot animation showing your baby seal companion"
          />
          <div className="pointer-events-none absolute inset-0 rounded-2xl shadow-[inset_0_0_14px_rgba(63,210,255,0.3)]" />
        </div>

        {/* Progress Bar & Status Readout */}
        <div className="relative z-10 w-full px-2">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-cyan-200 mb-1.5">
            <span className="truncate pr-2">{stepText}</span>
            <span className="text-cyan-100 tabular-nums">{Math.round(progress)}%</span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full border border-cyan-400/30 bg-slate-950 shadow-inner">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-300 shadow-[0_0_12px_#38bdf8] transition-all duration-100 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Interactive Enter / Dive In Button */}
        <div className="relative z-10 mt-5 w-full">
          <button
            type="button"
            onClick={handleEnter}
            className={`pixel-font tank-btn is-active w-full py-3 text-sm font-bold tracking-wider uppercase transition-all duration-200 ${
              ready
                ? "animate-pulse shadow-[0_0_22px_rgba(63,210,255,0.6)]"
                : "opacity-90 hover:opacity-100"
            }`}
          >
            {ready
              ? isMobile
                ? "✨ [ TAP TO WAKE ] ✨"
                : "✨ [ DIVE IN ] ✨"
              : isMobile
                ? "Tap to Enter"
                : "Press Start / Click to Enter"}
          </button>
        </div>

        <p className="relative z-10 mt-2.5 text-[10px] text-cyan-200/50">
          {isMobile ? "Tap anywhere to wake companions" : "Press Enter or Space to dive in"}
        </p>
      </div>
    </div>
  );
}
