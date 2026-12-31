import { useState, type FormEvent } from "react";
import { checkPasscode } from "../pet/passcode";

// Kept outside the component so closing the prompt doesn't reset the counter.
let failures = 0;
let lockedUntil = 0;

export default function PasscodeGate({ onUnlock, onCancel }: { onUnlock: () => void; onCancel: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const wait = Math.ceil((lockedUntil - Date.now()) / 1000);
    if (wait > 0) {
      setError(`Too many tries. Wait ${wait}s.`);
    } else if (checkPasscode(code)) {
      failures = 0;
      onUnlock();
      return;
    } else if (++failures >= 5) {
      failures = 0;
      lockedUntil = Date.now() + 30_000;
      setError("Too many tries. Wait 30s.");
    } else {
      setError("Wrong passcode");
    }
    setCode("");
    setAttempt((n) => n + 1);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onCancel()}
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
    >
      <form
        key={attempt}
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label="Enter passcode"
        className={`pixel-font w-full max-w-72 rounded-2xl border border-cyan-300/35 tank-console p-6 text-center shadow-[0_0_30px_rgba(63,210,255,0.22)] ${attempt ? "shake" : ""}`}
      >
        <div className="text-3xl" aria-hidden>
          🔒
        </div>
        <input
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoFocus
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          aria-label="Passcode"
          placeholder="passcode"
          className="mt-3.5 w-full rounded-xl border border-cyan-400/25 bg-slate-950/70 px-3 py-2 text-center text-cyan-100 outline-none focus:border-cyan-300 focus:shadow-[0_0_10px_rgba(63,210,255,0.3)]"
        />
        <p className="mt-2 min-h-4 text-xs text-rose-300" role="alert">
          {error}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <button type="button" onClick={onCancel} className="tank-btn py-2 text-xs">
            cancel
          </button>
          <button type="submit" className="tank-btn is-active py-2 text-xs font-semibold">
            enter
          </button>
        </div>
      </form>
    </div>
  );
}
