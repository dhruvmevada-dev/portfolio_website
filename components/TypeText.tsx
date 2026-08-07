"use client";

import { useEffect, useRef, useState } from "react";

export default function TypeText({
  text,
  className = "",
  speed = 42,
  startDelay = 0,
  trigger = "mount",
  showCursor = true,
  cursorClassName = "",
  onDone,
}: {
  text: string;
  className?: string;
  speed?: number;
  startDelay?: number;
  trigger?: "mount" | "inView";
  showCursor?: boolean;
  cursorClassName?: string;
  onDone?: () => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [output, setOutput] = useState("");
  const [done, setDone] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const begin = () => {
      if (started.current) return;
      started.current = true;

      if (reduceMotion) {
        setOutput(text);
        setDone(true);
        onDone?.();
        return;
      }

      let i = 0;
      const startTimer = setTimeout(() => {
        const interval = setInterval(() => {
          i += 1;
          setOutput(text.slice(0, i));
          if (i >= text.length) {
            clearInterval(interval);
            setDone(true);
            onDone?.();
          }
        }, speed);
      }, startDelay);
      return () => clearTimeout(startTimer);
    };

    if (trigger === "mount") {
      begin();
      return;
    }

    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          begin();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(node);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span ref={ref} className={className}>
      {output}
      {showCursor && (
        <span
          className={`ml-0.5 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-current align-middle ${
            done ? "animate-blink" : "opacity-100"
          } ${cursorClassName}`}
        />
      )}
    </span>
  );
}
