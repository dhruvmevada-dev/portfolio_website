import Link from "next/link";
import { useEffect, useRef } from "react";
import { saved, useGame } from "@/lib/store";
import { ITEMS } from "@/lib/zones";

type Props = { onQuit: () => void; distance: () => number };

export default function PauseMenu(props: Props) {
  const open = useGame((s) => s.overlay === "pause");
  return open ? <Menu {...props} /> : null;
}

function Menu({ onQuit, distance }: Props) {
  const { got, set } = useGame();
  const resume = useRef<HTMLButtonElement>(null);
  const summary = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    resume.current?.focus({ preventScroll: true });
    if (summary.current)
      summary.current.textContent = `${distance()} m this run, ${got.length} of ${ITEMS.length} collected. Best run: ${saved.best()} m.`;
  }, [distance, got]);

  return (
    <div className="over top">
      <div className="sheet small" role="dialog" aria-modal="true" aria-label="Paused">
        <div className="body">
          <h2>Paused</h2>
          <p ref={summary} />
          <div className="row">
            <button className="btn primary" ref={resume} onClick={() => set({ overlay: null })}>
              Resume
            </button>
            <Link className="btn" href="/sections/" onClick={() => set({ overlay: null })}>
              Browse sections
            </Link>
            <button className="btn" onClick={onQuit}>
              Start screen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
