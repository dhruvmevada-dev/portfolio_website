"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RangeResult, SkillRange as Range } from "@/game/range";
import { prefersCalm, useGame } from "@/lib/store";
import { ZONES } from "@/lib/zones";

declare global {
  interface Window {
    /** The open skill range, for automated checks in development */
    __range?: Range;
  }
}

const SKILLS = ZONES.find((z) => z.id === "skills")!.items.map((item) => item.title);

type Phase = "loading" | "failed" | "intro" | "run" | "paused" | "done";
type Flight = { skill: number; x: number; y: number };

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Skills pop up and vanish. The visitor collects them with a charged blast. */
export default function SkillRange() {
  const overlay = useGame((s) => s.overlay);
  const [phase, setPhase] = useState<Phase>("loading");
  const [got, setGot] = useState<number[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [note, setNote] = useState("");
  const [result, setResult] = useState<RangeResult | null>(null);
  const [sound, setSound] = useState(true);

  const stage = useRef<HTMLDivElement>(null);
  const aim = useRef<HTMLDivElement>(null);
  const xp = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const range = useRef<Range | null>(null);

  useEffect(() => {
    let cancelled = false;
    let current: Range | null = null;
    const container = stage.current!;
    const boot = async () => {
      try {
        const displayFont =
          getComputedStyle(container).getPropertyValue("--font-game").trim() || "sans-serif";
        const [{ SkillRange: RangeClass }] = await Promise.all([
          import("@/game/range"),
          Promise.race([
            document.fonts.load(`700 80px ${displayFont}`),
            new Promise((resolve) => setTimeout(resolve, 2500)),
          ]).catch(() => {}),
        ]);
        if (cancelled) return;
        current = new RangeClass({
          container,
          aim: aim.current!,
          skills: SKILLS,
          displayFont,
          calm: prefersCalm(),
          events: {
            // Changes every frame, so it is written straight to the page without a React render.
            score: (points, seconds) => {
              if (xp.current) xp.current.textContent = `${points} XP`;
              if (time.current) time.current.textContent = clock(seconds);
            },
            collect: (skill, x, y) => {
              setGot((list) => [...list, skill]);
              setFlights((list) => [...list, { skill, x, y }]);
            },
            note: setNote,
            done: setResult,
            lost: () => {
              current?.dispose();
              current = null;
              range.current = null;
              setPhase("failed");
            },
          },
        });
        range.current = current;
        window.__range = current;
        setPhase("intro");
      } catch (error) {
        if (cancelled) return;
        console.error("The skill range could not start.", error);
        setPhase("failed");
      }
    };
    // Waiting a moment keeps React's double start in development from loading it twice.
    const timer = setTimeout(boot, 50);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      current?.dispose();
      range.current = null;
      delete window.__range;
    };
  }, []);

  useEffect(() => {
    range.current?.setPaused(phase === "paused" || overlay !== null);
  }, [phase, overlay]);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(""), 1700);
    return () => clearTimeout(timer);
  }, [note]);

  // Show the result once the last tag has reached the list.
  useEffect(() => {
    if (!result || flights.length) return;
    const timer = setTimeout(() => setPhase("done"), 350);
    return () => clearTimeout(timer);
  }, [result, flights]);

  const running = phase === "run" && !result;
  useEffect(() => {
    if (phase !== "run" && phase !== "paused") return;
    const pause = () => running && setPhase("paused");
    const onKey = (e: KeyboardEvent) => {
      const { overlay: open, inboxOpen } = useGame.getState();
      if (e.key !== "Escape" || open || inboxOpen) return;
      // Outside a round, Escape leaves the page like on every other section.
      e.stopImmediatePropagation();
      if (phase === "paused") setPhase("run");
      else pause();
    };
    const onHide = () => document.hidden && pause();
    addEventListener("keydown", onKey, true);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      removeEventListener("keydown", onKey, true);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [phase, running]);

  const start = () => {
    setGot([]);
    setFlights([]);
    setNote("");
    setResult(null);
    setPhase("run");
    (document.activeElement as HTMLElement | null)?.blur();
    range.current?.sound.wake();
    range.current?.start();
  };
  const toggleSound = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (range.current) range.current.sound.on = !sound;
    setSound(!sound);
    e.currentTarget.blur();
  };
  const land = useCallback(
    (skill: number) => setFlights((list) => list.filter((flight) => flight.skill !== skill)),
    [],
  );

  const intro = phase === "loading" || phase === "failed" || phase === "intro";
  return (
    <main className="range" data-phase={phase}>
      <div className="range-stage" ref={stage} aria-hidden="true" />

      <div hidden={intro} inert={phase !== "run"}>
        <div className="shelf">
          <div className="score">
            <span ref={xp}>0 XP</span>
            <span ref={time}>0:00</span>
          </div>
          <span className="range-count">
            Skills {got.length - flights.length}/{SKILLS.length}
          </span>
          <ul>
            {got.map((skill) => (
              <li
                key={skill}
                data-skill={skill}
                className={flights.some((flight) => flight.skill === skill) ? "flying" : undefined}
              >
                {SKILLS[skill]}
              </li>
            ))}
          </ul>
        </div>
        <p className="range-note" role="status">
          {note}
        </p>
        <p className="range-hint">Click or Space to charge and blast. Arrow keys also aim.</p>
        <div className="range-buttons">
          <button className="btn" aria-pressed={sound} onClick={toggleSound}>
            {sound ? "Sound on" : "Sound off"}
          </button>
          <button className="btn" onClick={() => running && setPhase("paused")}>
            Pause
          </button>
        </div>
      </div>

      <div className="range-aim" ref={aim} hidden={phase !== "run"} aria-hidden="true">
        <svg viewBox="0 0 54 54">
          <circle cx="27" cy="27" r="16" />
          <circle className="charge" cx="27" cy="27" r="20" />
          <path d="M27 4v9M27 41v9M4 27h9M41 27h9M27 27h.01" />
        </svg>
      </div>

      {flights.map((flight) => (
        <FlyingSkill key={flight.skill} flight={flight} onLand={land} />
      ))}

      {intro && (
        <div className="range-intro">
          <div>
            <h1>Skill range</h1>
            <p>
              {phase === "failed"
                ? "The 3D range cannot run in this browser. Every skill is on the skills page."
                : `Skills flash up and vanish. Lock on, let the blaster charge, and blast each one before it slips away. There are ${SKILLS.length} to collect.`}
            </p>
            <div className="row">
              {phase !== "failed" && (
                <button className="btn primary" disabled={phase === "loading"} onClick={start}>
                  {phase === "loading" ? "Loading" : "Start"}
                </button>
              )}
              <Link className="btn" href="/skills/">
                See all skills
              </Link>
              <Link className="btn" href="/">
                Back
              </Link>
            </div>
          </div>
        </div>
      )}

      {phase === "paused" && (
        <Panel title="Paused" text={`${got.length} of ${SKILLS.length} skills collected so far.`} got={got}>
          <button className="btn primary" autoFocus onClick={() => setPhase("run")}>
            Keep shooting
          </button>
          <button className="btn" onClick={start}>
            Start over
          </button>
        </Panel>
      )}
      {phase === "done" && result && (
        <Panel
          title={`All ${SKILLS.length} skills collected`}
          text={`${clock(result.seconds)} on the clock, ${Math.round(result.accuracy * 100)}% accuracy, ${result.xp} XP, ${result.away} got away.`}
          got={got}
        >
          <button className="btn primary" autoFocus onClick={start}>
            Play again
          </button>
        </Panel>
      )}
    </main>
  );
}

type PanelProps = { title: string; text: string; got: number[]; children: React.ReactNode };

function Panel({ title, text, got, children }: PanelProps) {
  return (
    <div className="over">
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} style={{ maxWidth: 580 }}>
        <div className="body">
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <ul className="chips">
            {SKILLS.map((skill, i) => (
              <li key={skill} style={got.includes(i) ? { background: "var(--w)" } : undefined}>
                {skill}
              </li>
            ))}
          </ul>
          <div className="row">
            {children}
            <Link className="btn" href="/">
              Leave
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A collected tag on its way to the list at the top left. */
function FlyingSkill({ flight, onLand }: { flight: Flight; onLand: (skill: number) => void }) {
  const tag = useRef<HTMLDivElement>(null);
  const { skill, x, y } = flight;

  useLayoutEffect(() => {
    const element = tag.current!;
    const place = document.querySelector<HTMLElement>(`.range [data-skill="${skill}"]`);
    const target = place?.getBoundingClientRect();
    if (!target || prefersCalm()) {
      onLand(skill);
      return;
    }
    const w = element.offsetWidth / 2;
    const h = element.offsetHeight / 2;
    const at = (left: number, top: number, scale: number, turn: number) =>
      `translate(${left - w}px, ${top - h}px) rotate(${turn}deg) scale(${scale})`;
    const animation = element.animate(
      [
        { transform: at(x, y, 1.1, 0) },
        { transform: at(x, y - 26, 1.55, -4), offset: 0.3 },
        { transform: at(target.left + target.width / 2, target.top + target.height / 2, 0.72, 0) },
      ],
      { duration: 900, easing: "ease-in-out", fill: "forwards" },
    );
    animation.onfinish = () => onLand(skill);
    return () => {
      animation.onfinish = null;
      animation.cancel();
    };
  }, [skill, x, y, onLand]);

  return (
    <div className="flight" ref={tag} aria-hidden="true">
      {SKILLS[skill]}
    </div>
  );
}
