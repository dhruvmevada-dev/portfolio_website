import Link from "next/link";
import { useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import type { Tip } from "@/game/engine";
import { prefersCalm, useGame, type Flight } from "@/lib/store";
import { LAP, ZONES } from "@/lib/zones";
import { ZoneIcon } from "./icons";
import { vars } from "./theme";

/** The score changes every frame, so it is written straight to the page without a React render. */
export type HudHandle = { score: (xp: number, metres: number, lap: number) => void };
export type Title = { id: number; heading: string; text: string; colour: string };

const LAP_COLOURS = `linear-gradient(90deg, ${ZONES.map(
  (z) => `${z.c} ${(z.at / LAP) * 100}% ${((z.at + z.len) / LAP) * 100}%`,
).join()})`;

type Props = { ref: Ref<HudHandle>; title: Title | null; tip: Tip | null; inert: boolean };

export default function Hud({ ref, title, tip, inert }: Props) {
  const xpRef = useRef<HTMLSpanElement>(null);
  const metresRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLElement>(null);
  const shown = useRef({ xp: -1, metres: -1 });
  const flights = useGame((s) => s.flights);

  useImperativeHandle(ref, () => ({
    score(xp, metres, lap) {
      const last = shown.current;
      if (xp !== last.xp && xpRef.current) xpRef.current.textContent = `${xp} XP`;
      if (metres !== last.metres && metresRef.current) metresRef.current.textContent = `${metres} m`;
      if (dotRef.current) dotRef.current.style.left = `${lap * 100}%`;
      shown.current = { xp, metres };
    },
  }));

  return (
    <div className="hud" inert={inert}>
      <Shelf>
        <div className="score">
          <span ref={xpRef}>0 XP</span>
          <span ref={metresRef}>0 m</span>
        </div>
      </Shelf>
      <div className="lap" aria-hidden="true">
        <i style={{ background: LAP_COLOURS }} />
        <b ref={dotRef} />
      </div>
      <div aria-live="polite">
        {title && (
          <div className="title" key={title.id} style={vars({ "--c": title.colour })}>
            <strong>{title.heading}</strong>
            <span>{title.text}</span>
          </div>
        )}
      </div>
      <div role="status">
        {tip && (
          <div className="tip">
            {tip.key && <kbd>{tip.key}</kbd>}
            {tip.text}
          </div>
        )}
      </div>
      {flights.map((flight) => (
        <FlyingTag key={flight.item.id} flight={flight} />
      ))}
    </div>
  );
}

/** Everything collected so far, grouped by section. */
function Shelf({ children }: { children: React.ReactNode }) {
  const { got, flights, zone } = useGame();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(0);

  useEffect(() => {
    const onResize = () => setSize(innerWidth * 1e5 + innerHeight);
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, []);

  // When the list outgrows the screen, fold the sections furthest from the current one.
  useLayoutEffect(() => {
    const element = box.current!;
    const chapters = [...element.querySelectorAll<HTMLElement>(".chapter")];
    chapters.forEach((c) => (c.dataset.shut = "false"));
    if (innerWidth <= 820) return;
    for (let k = 1; k < chapters.length && element.offsetHeight > innerHeight - 30; k++)
      chapters[(zone + k) % chapters.length].dataset.shut = "true";
  }, [got, zone, size]);

  return (
    <div className="shelf" ref={box}>
      {children}
      {ZONES.map((z) => {
        const flying = (id: string) => flights.some((f) => f.item.id === id);
        const items = z.items.filter((item) => got.includes(item.id));
        const landed = items.filter((item) => !flying(item.id)).length;
        return (
          <div
            key={z.id}
            className={`chapter${items.length ? " some" : ""}${z.i === zone ? " now" : ""}`}
            style={vars({ "--w": z.c })}
          >
            <Link href={`/${z.id}/`} aria-label={`${z.name}, ${landed} of ${z.items.length} collected`}>
              <ZoneIcon id={z.id} />
              <span>{z.name}</span>
              <b>
                {landed}/{z.items.length}
              </b>
            </Link>
            {items.length > 0 && (
              <ul>
                {items.map((item) => (
                  <li key={item.id} data-item={item.id} className={flying(item.id) ? "flying" : undefined}>
                    {item.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** A name tag flying from the track to its place in the list. */
function FlyingTag({ flight: { item, x, y } }: { flight: Flight }) {
  const tag = useRef<HTMLDivElement>(null);
  const land = useGame((s) => s.land);

  useLayoutEffect(() => {
    const element = tag.current!;
    if (prefersCalm()) {
      land(item.id);
      return;
    }
    const place = document.querySelector<HTMLElement>(`[data-item="${item.id}"]`);
    const chapter = place?.closest(".chapter")?.querySelector("a");
    const target = (place?.offsetParent ? place : chapter)?.getBoundingClientRect();
    if (!target) {
      land(item.id);
      return;
    }
    const w = element.offsetWidth;
    const h = element.offsetHeight;
    const x0 = x - w / 2;
    const y0 = y - h / 2;
    const x1 = target.left + target.width / 2 - w / 2;
    const y1 = target.top + target.height / 2 - h / 2;
    const at = (left: number, top: number, scale: number, turn: number) =>
      `translate(${left}px, ${top}px) rotate(${turn}deg) scale(${scale})`;
    const animation = element.animate(
      [
        { transform: at(x0, y0, 0.6, 0) },
        { transform: at(x0, y0 - 40, 1.3, -4), offset: 0.28, easing: "cubic-bezier(.6,0,.4,1)" },
        { transform: at(x1 + (x0 - x1) * 0.35, Math.min(y0, y1) - 30, 1, 6), offset: 0.7 },
        { transform: at(x1, y1, 0.72, 0) },
      ],
      { duration: 850, fill: "forwards" },
    );
    animation.onfinish = () => land(item.id);
    return () => {
      animation.onfinish = null;
      animation.cancel();
    };
  }, [item, x, y, land]);

  return (
    <div className="flight" ref={tag} style={vars({ "--w": ZONES[item.zone].c })} aria-hidden="true">
      {item.title}
    </div>
  );
}
