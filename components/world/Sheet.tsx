"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useGame } from "@/lib/store";
import type { ZoneId } from "@/lib/zones";
import { ZoneIcon } from "./icons";
import { vars } from "./theme";

type Props = {
  zone?: ZoneId;
  colour?: string;
  title: string;
  subtitle: React.ReactNode;
  children: React.ReactNode;
};

/** A section page, shown as a panel over the world. */
export default function Sheet({ zone, colour = "#ffd23f", title, subtitle, children }: Props) {
  const running = useGame((s) => s.mode === "run");
  const panel = useRef<HTMLElement>(null);

  useEffect(() => panel.current?.focus({ preventScroll: true }), []);

  return (
    <div className="over">
      <main className="sheet" ref={panel} tabIndex={-1} style={vars({ "--c": colour })}>
        <header>
          {zone && <ZoneIcon id={zone} />}
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <Link className="close" href="/" aria-label="Close">
            ×
          </Link>
        </header>
        <div className="body">{children}</div>
        <footer>
          <Link className="btn primary" href="/">
            {running ? "Back to the run" : "Close"}
          </Link>
          {zone && (
            <Link className="btn" href="/sections/">
              All sections
            </Link>
          )}
        </footer>
      </main>
    </div>
  );
}
