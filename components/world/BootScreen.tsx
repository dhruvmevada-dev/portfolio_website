import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { projects, skillCategories } from "@/data/portfolio";
import { WHOIS } from "@/lib/commands";
import { keySound } from "@/lib/key-sound";
import { BOOTED_KEY, prefersCalm, saved, useGame } from "@/lib/store";
import { ZONES } from "@/lib/zones";

const COMMAND = "sudo whois 'dhruv'";

type Line = { tag?: string; text: string };
const ok = (text: string): Line => ({ tag: "[  OK  ]", text });

const LOG: Line[] = [
  { text: "dhruv-os 1.5 (tty1)" },
  { text: "Loading kernel modules" },
  ok("Started random number generator"),
  ok("Started secure shell on port 22"),
  ok("Firewall rules loaded: 443 open, everything else dropped"),
  { text: "Verifying signatures" },
  ok("sha256 checksums match"),
  { text: "Mounting pages" },
  ...ZONES.map((zone) => ok(`Mounted /${zone.id}  ${zone.items.length} items  "${zone.line}"`)),
  { text: "Loading skills" },
  ...skillCategories.flatMap((group) => group.items).map((skill) => ok(`Loaded module ${skill}`)),
  { text: "Scanning projects" },
  ...projects.map((p) => ok(`Found /projects/${p.slug}  [${p.category}]`)),
  ok("Castle gates locked, one-time codes ready"),
  ok("Started terminal service"),
  ok("Reached target: portfolio"),
];

// One counter drives the whole sequence: log lines, a pause, typed letters, a pause, then the answer.
const TYPING = LOG.length + 1;
const ANSWER = TYPING + COMMAND.length + 1;
const END = ANSWER + WHOIS.length;

function delay(step: number) {
  if (step < LOG.length) return LOG[step].tag ? 38 : 170;
  if (step === LOG.length) return 420;
  if (step < ANSWER - 1) return 55 + ((step * 37) % 50);
  return step === ANSWER - 1 ? 380 : 55;
}

/** First thing on the page: a machine starting up, which then asks for any key. */
export default function BootScreen() {
  const boot = useGame((s) => s.boot);
  return boot === "off" ? null : <Screen />;
}

function Screen() {
  const { progress, ready, failed, set } = useGame();
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const scroll = useRef<HTMLDivElement>(null);
  const waiting = step >= END;

  // Shown once per visit. "reboot" in the terminal brings it back.
  useEffect(() => {
    if (saved.booted()) set({ boot: "off" });
    else set({ boot: "on" });
  }, [set]);

  useEffect(() => {
    if (waiting) return;
    const timer = setTimeout(() => setStep(prefersCalm() ? END : step + 1), delay(step));
    return () => clearTimeout(timer);
  }, [step, waiting]);

  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  });

  const next = useCallback(() => {
    if (leaving) return;
    if (useGame.getState().sound) keySound("enter");
    if (!waiting) return setStep(END);
    saved.setBooted();
    setLeaving(true);
  }, [leaving, waiting]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => set({ boot: "off" }), prefersCalm() ? 0 : 420);
    return () => clearTimeout(timer);
  }, [leaving, set]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Leave browser shortcuts alone, and do not count a modifier as "any key".
      if (e.ctrlKey || e.metaKey || e.altKey || /^(Shift|Control|Alt|Meta|CapsLock|F\d+)$/.test(e.key))
        return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) next();
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [next]);

  const typed = COMMAND.slice(0, Math.max(0, step - TYPING));
  const filled = Math.round((ready ? 1 : progress) * 20);

  return (
    <>
      <div
        className="boot"
        id="boot"
        role="dialog"
        aria-label="Start-up screen"
        data-leaving={leaving}
        onClick={next}
        suppressHydrationWarning
      >
        <div className="boot-scroll" ref={scroll}>
          <div aria-hidden="true">
            {LOG.slice(0, step).map((line, i) => (
              <p key={i}>
                <span className="dim">[{(0.041 + i * 0.0837).toFixed(4).padStart(8)}] </span>
                {line.tag && <span className="ok">{line.tag} </span>}
                {line.text}
              </p>
            ))}
          </div>
          {step >= LOG.length && (
            <p className="boot-command">
              <span className="ok">visitor@dhruv</span>:<span className="path">~</span>$ {typed}
              {step < ANSWER && <i className="caret" />}
            </p>
          )}
          {WHOIS.slice(0, Math.max(0, step - ANSWER)).map(([label, value]) => (
            <p key={label}>
              <span className="dim">{label.padEnd(10)}</span>
              {value}
            </p>
          ))}
          {waiting && (
            <>
              <p className="boot-world">
                <span className="dim">{"3D world".padEnd(10)}</span>
                {failed
                  ? "not available in this browser, pages only"
                  : ready
                    ? "ready"
                    : `[${"#".repeat(filled)}${".".repeat(20 - filled)}] ${Math.round(progress * 100)}%`}
              </p>
              <button className="boot-enter">
                Press any key to enter
                <i className="caret" />
              </button>
            </>
          )}
        </div>
        {!waiting && <p className="boot-skip">Press any key to skip</p>}
      </div>
      {/* Hides the screen before the first paint for a visitor who has already seen it. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("${BOOTED_KEY}"))document.getElementById("boot").hidden=true}catch(e){}`,
        }}
      />
      <noscript>
        <style>{"#boot{display:none}"}</style>
      </noscript>
    </>
  );
}
