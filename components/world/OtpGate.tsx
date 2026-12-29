import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGame } from "@/lib/store";
import { CASTLE_COLOUR } from "./theme";

/** The castle lock: asks for the code that was sent to the demo inbox. */
export default function OtpGate() {
  const open = useGame((s) => s.overlay === "otp" && s.wanted !== null);
  return open ? <Gate /> : null;
}

function Gate() {
  const router = useRouter();
  const { wanted, set, unlock } = useGame();
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "wrong" | "open">("idle");
  const [attempt, setAttempt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const project = wanted!;

  useEffect(() => input.current?.focus({ preventScroll: true }), []);

  // Let the gate rise before the project opens.
  useEffect(() => {
    if (status !== "open") return;
    const timer = setTimeout(() => {
      set({ overlay: null });
      router.push(`/projects/${project.slug}/`);
    }, 900);
    return () => clearTimeout(timer);
  }, [status, project, router, set]);

  const openGate = () => {
    if (status === "open") return;
    unlock();
    setStatus("open");
  };

  const change = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    if (digits.length < 6) setStatus("idle");
    else if (digits === useGame.getState().mail?.code) openGate();
    else {
      setStatus("wrong");
      setAttempt((n) => n + 1);
    }
  };

  return (
    <div className={`over top otp ${status}`}>
      <div
        className="sheet small"
        role="dialog"
        aria-modal="true"
        aria-label="Castle lock"
        key={attempt ? `try${attempt % 2}` : "first"}
      >
        <CastleGate flag={CASTLE_COLOUR[project.category]} />
        <div className="body">
          <div>
            <h2>{project.category} castle: OTP sent</h2>
            <p>Open the inbox at the top right, copy your code and enter it here.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              change(code);
            }}
          >
            <label htmlFor="castle-code">6-digit code</label>
            <input
              id="castle-code"
              ref={input}
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              value={code}
              readOnly={status === "open"}
              aria-invalid={status === "wrong"}
              aria-describedby="castle-code-message"
              onChange={(e) => change(e.target.value)}
            />
            <p className="message" id="castle-code-message" role="status">
              {status === "wrong" && "That code does not match. Check the inbox and try again."}
              {status === "open" && "Castle unlocked"}
            </p>
          </form>
          <div className="row">
            <button
              className="btn primary"
              data-inbox
              onClick={() => set({ inboxOpen: true, unread: false, toast: null })}
            >
              Open inbox
            </button>
            <button className="btn" onClick={openGate}>
              Skip lock
            </button>
            <button className="btn" onClick={() => set({ overlay: null, inboxOpen: false })}>
              Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CastleGate({ flag }: { flag: string }) {
  return (
    <div className="castle-gate" aria-hidden="true">
      <svg viewBox="0 0 440 190" preserveAspectRatio="xMidYMax slice">
        <circle cx="330" cy="70" r="32" fill="#fff0b8" />
        <path d="M0 190v-50q60-40 130-12t150-10 160 10v62z" fill="#7a3a5c" />
        <path d="M170 190V104a50 50 0 0 1 100 0v86z" fill="#ffd9b0" />
        <g className="bars" stroke="#10131c" strokeWidth="7" fill="none">
          <path d="M182 70v125M201 60v135M220 55v140M239 60v135M258 70v125M170 96h100M170 128h100M170 160h100" />
        </g>
        <path
          fillRule="evenodd"
          d="M88 190V34h20v14h18V34h20v14h28V38h20v10h52V38h20v10h28V34h20v14h18V34h20v156zM170 190h100v-86a50 50 0 0 0-100 0z"
          fill="#c9cfdd"
          stroke="#10131c"
          strokeWidth="4"
        />
        <path d="M118 34V4l30 9-30 9" stroke="#10131c" strokeWidth="3" fill={flag} />
      </svg>
    </div>
  );
}
