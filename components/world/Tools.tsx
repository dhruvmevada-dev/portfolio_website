import { useGame } from "@/lib/store";

/** Terminal, inbox and pause buttons, plus the "new message" notification. */
export default function Tools({ onPause, canPause }: { onPause: () => void; canPause: boolean }) {
  const { overlay, inboxOpen, unread, toast, set } = useGame();
  const toggleInbox = () => set({ inboxOpen: !inboxOpen, unread: false, toast: null });

  return (
    <>
      <div className="tools">
        <button
          aria-label={overlay === "terminal" ? "Close terminal" : "Open terminal"}
          onClick={() => set({ overlay: overlay === "terminal" ? null : "terminal", inboxOpen: false })}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6l6 6-6 6M12 19h8" />
          </svg>
        </button>
        <button
          data-inbox
          aria-label={unread ? "Open inbox, 1 new message" : "Open inbox"}
          aria-expanded={inboxOpen}
          onClick={toggleInbox}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18v12H3zM3 7l9 7 9-7" />
          </svg>
          {unread && <span className="badge">1</span>}
        </button>
        {canPause && (
          <button aria-label="Pause" onClick={onPause}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5v14M16 5v14" />
            </svg>
          </button>
        )}
      </div>
      <div role="status">
        {toast && (
          <button className={`toast${overlay === "terminal" ? " low" : ""}`} data-inbox onClick={toggleInbox}>
            <b>{toast.title}</b>
            {toast.text}
          </button>
        )}
      </div>
    </>
  );
}
