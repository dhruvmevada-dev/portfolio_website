import { useEffect, useRef, useState } from "react";
import { useGame } from "@/lib/store";
import { CASTLE_COLOUR, vars } from "./theme";

/** Demo inbox that receives the castle codes. Nothing leaves the browser. */
export default function Inbox() {
  const open = useGame((s) => s.inboxOpen);
  return open ? <InboxPanel /> : null;
}

function InboxPanel() {
  const { mail, set } = useGame();
  const [label, setLabel] = useState("Copy code");
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    const onPointer = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".inbox, [data-inbox], .otp input, .terminal"))
        set({ inboxOpen: false });
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [set]);

  const copy = async () => {
    if (!mail) return;
    try {
      await navigator.clipboard.writeText(mail.code);
      setLabel("Copied, now paste it");
      setTimeout(() => {
        set({ inboxOpen: false });
        document.querySelector<HTMLInputElement>(".otp input, .over:not([hidden]) .terminal input")?.focus();
      }, 900);
    } catch {
      setLabel("Copy is blocked, type it in");
    }
  };

  return (
    <div className="inbox" ref={panel} role="dialog" aria-label="Inbox" tabIndex={-1}>
      <h2>Inbox</h2>
      {mail ? (
        <div className="mail" style={vars({ "--c": CASTLE_COLOUR[mail.castle] })}>
          <p>{mail.castle} castle code</p>
          <strong>{mail.code}</strong>
          <button className="btn" onClick={copy}>
            {label}
          </button>
        </div>
      ) : (
        <p>No messages yet. Try opening a project.</p>
      )}
      <p className="note">
        This is a demo inbox. The code is made in your browser, and nothing is sent to a phone or email.
      </p>
    </div>
  );
}
