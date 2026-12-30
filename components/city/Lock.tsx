import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Spot } from "@/lib/city";
import { useCity } from "@/lib/city-store";
import { prefersCalm } from "@/lib/store";

/** The demo code lock in front of project pages. */
export default function Lock() {
  const spot = useCity((s) => s.locked);
  return spot && <LockDialog key={spot.id} spot={spot} />;
}

function LockDialog({ spot }: { spot: Spot }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"" | "wrong" | "good">("");

  useEffect(() => {
    dialog.current?.showModal();
    // The message arrives a moment later, like a real one.
    const timer = setTimeout(() => useCity.setState({ inbox: true, unread: false }), 900);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (status !== "good") return;
    const timer = setTimeout(
      () => {
        useCity.setState({ unlocked: true, locked: null, inbox: false, unread: false });
        router.push(spot.page!, { scroll: false });
      },
      prefersCalm() ? 0 : 650,
    );
    return () => clearTimeout(timer);
  }, [status, router, spot]);

  const change = (value: string) => {
    if (status === "good") return;
    const digits = value.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    setStatus(digits.length < 6 ? "" : digits === useCity.getState().mail?.code ? "good" : "wrong");
  };

  return (
    <dialog
      id="lock"
      ref={dialog}
      className={status}
      aria-labelledby="locktitle"
      onClose={() => useCity.setState({ locked: null, inbox: false })}
    >
      <form className="sheet" onSubmit={(e) => e.preventDefault()}>
        <h2 id="locktitle">Project pages are locked</h2>
        <p>A 6-digit code was sent to the demo inbox at the top right. Enter it to open the project pages.</p>
        <div id="boxes">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} className={status !== "good" && i === Math.min(5, code.length) ? "at" : ""}>
              {code[i]}
            </i>
          ))}
          <input
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            aria-label="6-digit code"
            aria-describedby="lockmsg"
            aria-invalid={status === "wrong"}
            value={code}
            onChange={(e) => change(e.target.value)}
          />
        </div>
        <p id="lockmsg" role="status">
          {status === "wrong" && "That code does not match. Check the inbox."}
          {status === "good" && "Unlocked. Opening the page."}
        </p>
        <div className="row">
          <button type="button" className="btn alt" onClick={() => setStatus("good")}>
            Skip the lock
          </button>
          <button type="button" className="btn alt" onClick={() => dialog.current?.close()}>
            Back to the map
          </button>
        </div>
      </form>
      {/* Inside the dialog, because everything outside it is out of reach while it is open */}
      <Inbox onUse={() => change(useCity.getState().mail!.code)} />
    </dialog>
  );
}

/** The demo inbox. `onUse` fills in the code; without it the code opens the project directly. */
export function Inbox({ onUse }: { onUse?: () => void }) {
  const router = useRouter();
  const { inbox, mail } = useCity();
  if (!inbox) return null;
  const open = () => {
    useCity.setState({ unlocked: true, inbox: false });
    router.push(mail!.spot.page!, { scroll: false });
  };
  return (
    <div id="mail" role="region" aria-label="Inbox">
      <h2>Inbox</h2>
      <p role="status">
        {mail
          ? `Your code for ${mail.spot.name}. This is a demo: it was made in this page and nothing was sent.`
          : "No messages yet. Open a project page to get a code."}
      </p>
      {mail && <strong>{mail.code}</strong>}
      <div className="row">
        {mail && (
          <button type="button" className="btn" onClick={onUse ?? open}>
            Use code
          </button>
        )}
        <button type="button" className="btn alt" onClick={() => useCity.setState({ inbox: false })}>
          Close
        </button>
      </div>
    </div>
  );
}
