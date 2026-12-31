import { useCallback, useEffect, useState } from "react";
import AdminPanel from "../components/AdminPanel";
import Cube from "../components/Cube";
import EggHatchModal from "../components/EggHatchModal";
import Galaxy from "../components/Galaxy";
import PasscodeGate from "../components/PasscodeGate";
import PetProfileModal from "../components/PetProfileModal";
import SpeechBubble from "../components/SpeechBubble";
import { music } from "../pet/music";
import { RARITY_META } from "../pet/rarity";
import { unlockAudio } from "../pet/sound";
import { HABITATS } from "../pet/species";
import { World, type Snapshot } from "../pet/world";

/**
 * Dedicated touch-first mobile interface: unified with the exact same
 * frosted acrylic, deep tank navy, and glowing cyan aesthetic as the aquarium cube.
 */
export default function MobileApp() {
  const [world] = useState(() => new World());
  const [snap, setSnap] = useState<Snapshot>(() => world.snapshot());
  const refresh = useCallback(() => setSnap(world.snapshot()), [world]);

  const [admin, setAdmin] = useState<"closed" | "gate" | "open" | "tucked">("closed");
  const [profileOpen, setProfileOpen] = useState(false);

  const act = useCallback(
    (fn: () => void) => {
      unlockAudio();
      fn();
      refresh();
    },
    [refresh],
  );

  // Music starts on the first tap if it is enabled (browsers require a gesture).
  useEffect(() => {
    const start = () => {
      if (world.state.music) music.start();
      window.removeEventListener("pointerdown", start);
    };
    window.addEventListener("pointerdown", start);
    return () => window.removeEventListener("pointerdown", start);
  }, [world]);

  const toggleMusic = () =>
    act(() => {
      const next = !world.state.music;
      world.state.music = next;
      world.save();
      if (next) music.start();
      else music.stop();
    });

  const m = snap.milestone;
  const activeRarity = RARITY_META[snap.rarity];
  const home = HABITATS[snap.view];
  const hatchedPet =
    snap.activeEgg?.hatchedPetId
      ? snap.allOwnedPets.find((p) => p.id === snap.activeEgg?.hatchedPetId) ?? null
      : null;

  return (
    <div className="m-app">
      <Galaxy />

      <div className="m-shell">
        {/* Top Console Bar */}
        <header className="m-topbar tank-header mb-1">
          <button
            type="button"
            className="m-avatar"
            onClick={() => setProfileOpen(true)}
            aria-label="Open your companions"
          >
            <span>{snap.speciesEmoji}</span>
          </button>

          <div className="m-title">
            <div className="m-name">{snap.name || "Mystery Egg"}</div>
            <div className="m-chips">
              <span className={`m-chip ${activeRarity.badgeClass}`}>{activeRarity.label}</span>
              <span className="m-chip m-chip-amber">🔥 {snap.streak}d</span>
              <span className="m-chip m-chip-cyan">Lv {snap.level}</span>
            </div>
          </div>

          <button
            type="button"
            className={`m-icon-btn ${snap.music ? "is-on" : ""}`}
            onClick={toggleMusic}
            aria-label={snap.music ? "Turn music off" : "Turn nostalgic music on"}
            aria-pressed={snap.music}
          >
            🎵
          </button>
          <button
            type="button"
            className={`m-icon-btn ${snap.sound ? "is-on" : ""}`}
            onClick={() =>
              act(() => {
                world.state.sound = !world.state.sound;
                world.save();
              })
            }
            aria-label={snap.sound ? "Mute sounds" : "Unmute sounds"}
            aria-pressed={snap.sound}
          >
            {snap.sound ? "🔊" : "🔇"}
          </button>
          <button
            type="button"
            className="m-icon-btn m-admin-btn"
            onClick={() => setAdmin("gate")}
            aria-label="Open admin panel"
          >
            🛠️
          </button>
        </header>

        {/* Scrollable content */}
        <main className="m-scroll">
          {/* The habitat scene */}
          <section className="m-scene">
            <Cube world={world} lightsOff={snap.lightsOff} view={snap.view} onChange={setSnap} />
          </section>

          {/* Status + digital 10-pip meters deck */}
          <section className="m-card tank-console">
            <p className="pixel-font tank-status text-center m-0 mb-2.5 pb-1 border-b border-cyan-400/15" aria-live="polite">
              ✨ {snap.status} ✨
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              <Meter label="Tummy" value={snap.food} />
              <Meter label="Joy" value={snap.joy} />
              <Meter label="Energy" value={snap.energy} />
            </div>
            {snap.id && !snap.roamUnlocked && (
              <p className="pixel-font text-center text-[10px] text-cyan-200/60 mt-2">
                🌊 Desktop Roaming unlocks at a 30-day streak · {snap.roamDays}/30
              </p>
            )}
          </section>

          {/* Primary care actions — acrylic console buttons */}
          <section className="grid grid-cols-4 gap-2">
            <Action icon={home.food} label="Feed" onClick={() => act(() => world.feed())} />
            <Action
              icon="⚽"
              label={snap.hasBall ? "Pack" : "Play"}
              active={snap.hasBall}
              onClick={() => act(() => world.toggleBall())}
            />
            <Action
              icon={snap.lightsOff ? "☀️" : "🌙"}
              label={snap.lightsOff ? "Wake" : "Sleep"}
              active={snap.lightsOff}
              onClick={() => act(() => world.toggleLights())}
            />
            <Action icon="🐾" label="Pets" onClick={() => setProfileOpen(true)} />
          </section>

          {/* Display mode selector */}
          {snap.id && (
            <section className="grid grid-cols-2 gap-1 rounded-xl border border-cyan-400/20 bg-slate-950/60 p-1">
              <button
                type="button"
                aria-pressed={snap.displayMode === "environment"}
                onClick={() => act(() => world.setPetDisplayMode(snap.id, "environment"))}
                className={`rounded-lg py-2 text-xs transition text-center ${
                  snap.displayMode === "environment"
                    ? "bg-cyan-400/25 text-cyan-100 font-semibold shadow-[0_0_8px_rgba(63,210,255,0.25)]"
                    : "text-slate-400 hover:text-cyan-200"
                }`}
              >
                🏠 {home.name}
              </button>
              <button
                type="button"
                aria-pressed={snap.displayMode === "roam"}
                onClick={() => act(() => world.setPetDisplayMode(snap.id, "roam"))}
                title={
                  snap.roamUnlocked
                    ? "Let this pet roam freely"
                    : `Unlock at a 30-day streak (${snap.roamDays}/30)`
                }
                className={`rounded-lg py-2 text-xs transition text-center ${
                  snap.displayMode === "roam"
                    ? "bg-cyan-400/25 text-cyan-100 font-semibold shadow-[0_0_8px_rgba(63,210,255,0.25)]"
                    : snap.roamUnlocked
                      ? "text-slate-400 hover:text-cyan-200"
                      : "text-slate-500"
                }`}
              >
                {snap.roamUnlocked ? "🌊 Roam" : `🔒 ${snap.roamDays}/30`}
              </button>
            </section>
          )}

          <p className="m-tip">
            Tap companion to stroke · {home.land ? "tap ground to call · tap sky to drop food" : "tap water to call · tap surface to drop food"}
          </p>
        </main>

        {/* Bottom navigation */}
        <nav className="m-nav tank-nav" aria-label="Primary">
          <button
            type="button"
            className="m-nav-btn is-active"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <span>🏠</span>Home
          </button>
          <button type="button" className="m-nav-btn" onClick={() => setProfileOpen(true)}>
            <span>🐾</span>Pets
            {snap.pets.length > 0 && <i className="m-nav-badge">{snap.pets.length}</i>}
          </button>
          <button
            type="button"
            className="m-nav-btn"
            onClick={() => {
              if (snap.activeEgg) {
                // If egg is waiting, tapping egg in bottom nav calls tapEgg directly or triggers modal
                act(() => world.tapEgg());
              } else {
                setProfileOpen(true);
              }
            }}
          >
            <span>🥚</span>
            <span>{snap.activeEgg ? "Hatch!" : "Egg"}</span>
            {snap.activeEgg && <i className="m-nav-badge">!</i>}
          </button>
          <button type="button" className="m-nav-btn" onClick={() => setAdmin("gate")}>
            <span>🛠️</span>Admin
          </button>
        </nav>
      </div>

      {/* Floating chat bubble follows the active pet */}
      <SpeechBubble world={world} />

      {/* First-run / active egg hatching */}
      {snap.activeEgg && (
        <EggHatchModal
          egg={snap.activeEgg}
          hatchedPet={hatchedPet}
          onTapEgg={() => act(() => world.tapEgg())}
          onConfirm={(name) => act(() => world.confirmHatchedEgg(name))}
        />
      )}

      {/* Companions, personalities and desktop settings */}
      {profileOpen && (
        <PetProfileModal world={world} snap={snap} act={act} onClose={() => setProfileOpen(false)} />
      )}

      {/* Admin */}
      {admin === "gate" && (
        <PasscodeGate
          onUnlock={() => setAdmin("open")}
          onCancel={() => setAdmin("closed")}
        />
      )}
      {(admin === "open" || admin === "tucked") && (
        <AdminPanel
          world={world}
          snap={snap}
          act={act}
          tucked={admin === "tucked"}
          onTuck={(tucked) => setAdmin(tucked ? "tucked" : "open")}
          onLock={() => setAdmin("closed")}
        />
      )}

      {/* Level-up / expansion celebration */}
      {m && (
        <div className="m-modal-backdrop" role="dialog" aria-modal="true" aria-label="Celebration">
          <div className="m-celebrate pixel-font tank-console">
            {m.level ? (
              <>
                <div className="m-celebrate-kicker">LEVEL UP</div>
                <div className="m-celebrate-emoji">🎉</div>
                <h2>
                  Lv {m.level.level} · {m.level.title}
                </h2>
                <p>{m.level.benefit}</p>
              </>
            ) : (
              <>
                <div className="m-celebrate-kicker">HOME EXPANDED</div>
                <div className="m-celebrate-emoji">🫧</div>
                {m.tank && (
                  <p>
                    {m.tank.w} × {m.tank.h} · expands again at Lv {m.tank.level + 5}
                  </p>
                )}
              </>
            )}
            <button
              type="button"
              className="m-primary-btn"
              onClick={() => act(() => world.clearMilestone())}
            >
              {m.tank ? "Watch it grow" : "Nice!"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  const cells = 10;
  const filled = Math.ceil(value / cells);
  const low = value < 25;
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="flex flex-col gap-1"
    >
      <div
        className={`pixel-font flex justify-between text-[10px] font-semibold tracking-wider uppercase ${
          low ? "text-rose-300" : "text-cyan-200"
        }`}
      >
        <span>{label}</span>
        <span className="text-[9px] opacity-80">{Math.round(value)}%</span>
      </div>
      <div className="flex gap-[2px] bg-slate-950/70 p-[2px] rounded-md border border-cyan-400/20 shadow-inner">
        {Array.from({ length: cells }, (_, i) => (
          <span
            key={i}
            className={`h-2 flex-1 rounded-xs transition-all ${
              i < filled
                ? low
                  ? "bg-rose-400 shadow-[0_0_6px_#fb7185]"
                  : "bg-cyan-300 shadow-[0_0_7px_#22d3ee]"
                : "bg-cyan-950/30 border border-cyan-500/10"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function Action({
  icon,
  label,
  onClick,
  active,
}: {
  icon: string;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className={`pixel-font tank-btn flex flex-col items-center justify-center gap-1 py-2 text-xs transition ${
        active ? "is-active" : ""
      }`}
      onClick={onClick}
    >
      <span className="text-xl leading-none">{icon}</span>
      <span className="text-[10px] font-medium tracking-wide uppercase">{label}</span>
    </button>
  );
}
