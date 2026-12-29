"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { ProjectCategory } from "@/data/portfolio";
import { CASTLE_COLOUR, vars } from "./theme";

type Props = {
  category: ProjectCategory;
  position: string;
  previous?: string;
  next?: string;
  children: React.ReactNode;
};

/** A project page inside a phone, with app-style paging: arrows, arrow keys or a swipe. */
export default function PhoneFrame({ category, position, previous, next, children }: Props) {
  const router = useRouter();
  const clock = useRef<HTMLSpanElement>(null);
  const page = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    page.current?.focus({ preventScroll: true });
    const tick = () => {
      const now = new Date();
      if (clock.current)
        clock.current.textContent = `${now.getHours()}:${String(now.getMinutes()).padStart(2, "0")}`;
    };
    tick();
    const timer = setInterval(tick, 10_000);
    return () => clearInterval(timer);
  }, []);

  const turn = (slug?: string) => slug && router.push(`/projects/${slug}/`);

  return (
    <div
      className="over"
      style={vars({ "--c": CASTLE_COLOUR[category] })}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") turn(next);
        if (e.key === "ArrowLeft") turn(previous);
      }}
      onTouchStart={(e) => {
        const inGallery = (e.target as HTMLElement).closest(".shots");
        touch.current = inGallery ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const dx = e.changedTouches[0].clientX - touch.current.x;
        const dy = e.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? next : previous);
      }}
    >
      <div className="phone">
        <div className="screen">
          <div className="status-bar" aria-hidden="true">
            <span ref={clock}>9:41</span>
            <span>{category}</span>
          </div>
          <div className="app-bar">
            <Link href="/projects/" aria-label="Back to projects">
              ‹
            </Link>
            {category} projects
          </div>
          <main className="app-page" ref={page} tabIndex={-1}>
            {children}
          </main>
          <nav className="app-nav" aria-label="More projects">
            <PageLink slug={previous} label="Previous project">
              ‹
            </PageLink>
            <span>{position}</span>
            <PageLink slug={next} label="Next project">
              ›
            </PageLink>
          </nav>
        </div>
      </div>
    </div>
  );
}

function PageLink({ slug, label, children }: { slug?: string; label: string; children: string }) {
  if (!slug)
    return (
      <a role="link" aria-disabled="true" aria-label={label}>
        {children}
      </a>
    );
  return (
    <Link href={`/projects/${slug}/`} aria-label={label}>
      {children}
    </Link>
  );
}
