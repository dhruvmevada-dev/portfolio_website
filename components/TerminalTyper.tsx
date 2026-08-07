"use client";

import { useEffect, useRef, useState } from "react";

export default function TerminalTyper({
  lines,
  speed = 30,
  lineDelay = 260,
  startDelay = 400,
  className = "",
  lineClassName = "text-muted",
}: {
  lines: string[];
  speed?: number;
  lineDelay?: number;
  startDelay?: number;
  className?: string;
  lineClassName?: string;
}) {
  const [printed, setPrinted] = useState<string[]>([]);
  const [activeLine, setActiveLine] = useState("");
  const [finished, setFinished] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setPrinted(lines);
      setActiveLine("");
      setFinished(true);
      return;
    }

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const typeLine = (lineIndex: number) => {
      if (cancelled) return;
      if (lineIndex >= lines.length) {
        setFinished(true);
        return;
      }
      const full = lines[lineIndex];
      let i = 0;
      const step = () => {
        if (cancelled) return;
        i += 1;
        setActiveLine(full.slice(0, i));
        if (i < full.length) {
          timers.push(setTimeout(step, speed));
        } else {
          timers.push(
            setTimeout(() => {
              setPrinted((prev) => [...prev, full]);
              setActiveLine("");
              typeLine(lineIndex + 1);
            }, lineDelay)
          );
        }
      };
      step();
    };

    timers.push(setTimeout(() => typeLine(0), startDelay));
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className={className}>
      {printed.map((line, i) => (
        <p key={i} className={lineClassName}>
          <span className="text-flutter">$</span> {line}
        </p>
      ))}
      {!finished && (
        <p className={lineClassName}>
          <span className="text-flutter">$</span> {activeLine}
          <span className="ml-0.5 inline-block h-[1em] w-[7px] translate-y-[2px] bg-flutter align-middle" />
        </p>
      )}
      {finished && (
        <p className={lineClassName}>
          <span className="text-flutter">$</span>{" "}
          <span className="animate-blink ml-0.5 inline-block h-[1em] w-[7px] translate-y-[2px] bg-flutter align-middle" />
        </p>
      )}
    </div>
  );
}
