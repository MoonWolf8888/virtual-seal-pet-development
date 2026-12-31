import { useEffect, useState } from "react";
import type { EggRecord } from "../pet/egg";
import { PERSONALITY_TRAITS } from "../pet/personality";
import { RARITY_META } from "../pet/rarity";
import { getSpecies } from "../pet/species";
import type { PetSummary } from "../pet/world";
import { EggAvatar, SpeciesAvatar } from "./SpeciesAvatar";

interface Props {
  egg: EggRecord;
  hatchedPet: PetSummary | null;
  onTapEgg: () => void;
  onConfirm: (customName: string) => void;
}

export default function EggHatchModal({ egg, hatchedPet, onTapEgg, onConfirm }: Props) {
  const [name, setName] = useState("");
  const rarityMeta = RARITY_META[egg.rarity];
  const speciesDef = getSpecies(egg.species);

  useEffect(() => {
    if (hatchedPet) {
      setName(hatchedPet.name);
    }
  }, [hatchedPet?.id]);

  const revealed = egg.stage === "revealed" && hatchedPet !== null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={revealed ? `New companion hatched: ${speciesDef.name}` : "Mystery egg hatching"}
    >
      <div
        className="pixel-font max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-cyan-300/30 tank-console p-5 text-center shadow-2xl sm:p-6"
        style={{ boxShadow: `0 0 42px ${rarityMeta.glowHex}33` }}
      >
        {!revealed ? (
          <>
            <div className="text-[11px] tracking-[0.3em] text-cyan-200 uppercase drop-shadow-[0_0_8px_rgba(63,210,255,0.4)]">
              {egg.source === "initial" ? "Your First Companion Egg" : "Mystery Companion Egg"}
            </div>
            <div className="mt-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-semibold ${rarityMeta.badgeClass}`}
              >
                ✨ {rarityMeta.label} Egg
              </span>
            </div>

            <button
              type="button"
              onClick={onTapEgg}
              aria-label="Tap egg to help hatch"
              className="mx-auto my-5 flex size-32 items-center justify-center rounded-full border border-cyan-400/30 bg-slate-900/80 shadow-[0_0_24px_rgba(63,210,255,0.2)] transition hover:scale-105 hover:border-cyan-300/50 active:scale-95"
            >
              <EggAvatar rarity={egg.rarity} progress={egg.progress} sizePx={104} />
            </button>

            <div className="mx-auto h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-950/80 border border-cyan-400/20 shadow-inner">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${Math.round(egg.progress)}%`,
                  backgroundColor: rarityMeta.glowHex,
                  boxShadow: `0 0 8px ${rarityMeta.glowHex}`,
                }}
              />
            </div>

            <p className="mt-3 text-xs text-cyan-100">
              {egg.stage === "cracking"
                ? "It's cracking open! Keep tapping!"
                : "Warming up... tap the egg to help it hatch!"}
            </p>
            <button
              type="button"
              onClick={onTapEgg}
              className="mt-4 w-full tank-btn py-2.5 text-xs text-cyan-100 font-semibold"
            >
              🥚 Tap Egg ({Math.round(egg.progress)}%)
            </button>
          </>
        ) : (
          <>
            <div className="text-[11px] tracking-[0.3em] text-cyan-200 uppercase drop-shadow-[0_0_8px_rgba(63,210,255,0.4)]">Companion Hatched!</div>
            <div className="mt-2 flex items-center justify-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-[11px] font-semibold ${rarityMeta.badgeClass}`}
              >
                ✨ {rarityMeta.label}
              </span>
              <span className="rounded-full border border-cyan-400/20 bg-slate-950/60 px-3 py-0.5 text-[11px] text-cyan-100">
                {speciesDef.emoji} {speciesDef.name}
              </span>
            </div>

            <div className="mx-auto my-4 flex h-28 w-36 items-center justify-center rounded-2xl border border-cyan-300/30 bg-slate-900/90 shadow-[0_0_18px_rgba(63,210,255,0.2)]">
              <SpeciesAvatar species={hatchedPet.species} happy animate sizePx={96} />
            </div>

            <p className="text-xs leading-relaxed text-slate-200">{speciesDef.description}</p>

            {/* Name input */}
            <label className="mt-4 block text-left">
              <span className="text-[10px] tracking-wider text-cyan-300 uppercase font-semibold">Companion Name</span>
              <input
                type="text"
                maxLength={16}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onConfirm(name)}
                className="mt-1 w-full rounded-xl border border-cyan-300/40 bg-slate-950/70 px-3 py-2 text-center text-sm text-cyan-100 outline-none focus:border-cyan-300 focus:shadow-[0_0_10px_rgba(63,210,255,0.3)]"
              />
            </label>

            {/* Unique Personality Reveal */}
            <div className="mt-4 rounded-xl border border-cyan-400/20 bg-slate-950/60 p-3 text-left">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-cyan-300 font-medium">Unique Personality</span>
                <span className="text-amber-200">{hatchedPet.personalityTag}</span>
              </div>
              <div className="mt-2 grid grid-cols-1 gap-x-3 gap-y-1.5 text-[10px] min-[430px]:grid-cols-2">
                {PERSONALITY_TRAITS.map((t) => {
                  const val = hatchedPet.originalPersonality[t.id];
                  return (
                    <div key={t.id} className="flex items-center justify-between gap-1">
                      <span className="text-slate-300">{t.label}</span>
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-950 border border-cyan-400/20">
                          <div className="h-full bg-cyan-300 shadow-[0_0_6px_#22d3ee]" style={{ width: `${val}%` }} />
                        </div>
                        <span className="w-6 text-right text-cyan-100">{val}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onConfirm(name)}
              className="mt-4 w-full tank-btn is-active py-2.5 text-sm font-semibold text-cyan-50"
            >
              🎉 Welcome {name.trim() || hatchedPet.name}!
            </button>
          </>
        )}
      </div>
    </div>
  );
}
