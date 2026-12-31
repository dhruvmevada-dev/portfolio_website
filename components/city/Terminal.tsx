import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { skillCategories } from "@/data/portfolio";
import { apiPath, ROUTES } from "@/lib/api";
import { isSpot, placeById, PLACES, targetById, type Target } from "@/lib/city";
import { suggest, toId, VERBS } from "@/lib/city-commands";
import { useCity } from "@/lib/city-store";
import { WHOIS } from "@/lib/commands";
import { keySound } from "@/lib/key-sound";
import { saved } from "@/lib/store";
import Icon from "./icons";

type Line = { text: string; kind?: "cmd" | "bad" };
type Props = {
  here: Target | null;
  go: (to: Target | null) => void;
  /** Bring the whole city back into view */
  onHome: () => void;
};

/** A full page load: the classic site has its own styles. It also releases the city. */
const load = (path: string) => {
  window.location.href = path;
};

const INTRO: Line[] = [
  { text: "Drive the map from here. Type / to pick a place, or help for every command." },
];

export default function Terminal({ here, go, onHome }: Props) {
  const router = useRouter();
  const open = useCity((s) => s.terminal);
  const sound = useCity((s) => s.sound);

  const [lines, setLines] = useState(INTRO);
  const [value, setValue] = useState("");
  const [mark, setMark] = useState(0);
  // No suggestions after Escape, or while the arrow keys walk through earlier commands
  const [quiet, setQuiet] = useState(false);
  const [big, setBig] = useState(false);
  /** How far the window was dragged from its place under the button */
  const [moved, setMoved] = useState([0, 0]);
  const grip = useRef<{ x: number; y: number; from: number[]; box: DOMRect } | null>(null);
  const slashes = useCity((s) => s.slashes);
  const [seen, setSeen] = useState(slashes);
  if (slashes !== seen) {
    setSeen(slashes);
    setValue("/");
    setMark(0);
    setQuiet(false);
  }
  const input = useRef<HTMLInputElement>(null);
  const out = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const past = useRef<string[]>([]);
  const cursor = useRef(0);

  const found = quiet ? [] : suggest(value);
  const best = found[mark]?.[0];
  const rest = best?.toLowerCase().startsWith(value.toLowerCase()) ? best.slice(value.length) : "";

  // The window opens from a button or the / key. Focus goes in, and back to the button afterwards.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
    else if (wasOpen.current) document.getElementById("openterm")?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);
  useLayoutEffect(() => {
    if (out.current) out.current.scrollTop = out.current.scrollHeight;
  }, [lines, open, found.length]);
  useEffect(() => {
    menu.current?.children[mark]?.scrollIntoView({ block: "nearest" });
  }, [mark]);

  const say = (text: string, kind?: Line["kind"]) => setLines((old) => [...old, { text, kind }]);
  const type = (text: string) => {
    setValue(text);
    setMark(0);
    setQuiet(false);
  };
  const close = () => useCity.setState({ terminal: false });
  const setSound = (on: boolean) => {
    useCity.setState({ sound: on });
    saved.setSound(on);
  };
  const visit = (target: Target) => {
    go(target);
    say(`Moving the map to ${target.name}.`);
  };

  async function get(target: Target) {
    const route = isSpot(target) ? `/${target.place}/${target.id}` : `/${target.id}`;
    // Places and projects are real JSON files. The smaller details only exist on the map.
    if (!ROUTES.includes(route)) {
      const { name, text } = target;
      return say(
        `200 OK\n${JSON.stringify({ name, ...(isSpot(target) && { info: target.sub }), text }, null, 2)}`,
      );
    }
    try {
      const answer = await fetch(apiPath(route));
      if (!answer.ok) throw new Error(String(answer.status));
      say(`200 OK\n${JSON.stringify(await answer.json(), null, 2)}`);
    } catch {
      say("503: no connection. Check your network and try again.", "bad");
    }
  }

  function run(text = value) {
    const raw = text.trim();
    type("");
    if (!raw) return;
    say(raw, "cmd");
    past.current.push(raw);
    cursor.current = past.current.length;

    const command = raw.replace(/^sudo\s+/i, "").replace(/^\/(?=.)/, "");
    const [, verb, argument] = command.match(/^(\S*)\s*(.*)$/)!;
    const target = targetById(toId(argument));
    const missing = () => say(`No place called "${argument}". Type ls to see them.`, "bad");

    switch (verb.toLowerCase()) {
      case "help":
        say(VERBS.map(([name, hint]) => name.trim().padEnd(13) + hint).join("\n"));
        return say(
          "A slash goes straight to a place: /skills, /projects, /smart-bunny\nTab or the right arrow completes. Arrow up repeats.",
        );
      case "ls":
      case "dir":
        if (argument && !target) return missing();
        if (target && !isSpot(target))
          return say(target.spots.map((s) => s.id.padEnd(30) + s.name).join("\n"));
        say(PLACES.map((p) => `${p.id.padEnd(15)}${p.spots.length} items`).join("\n"));
        return say('Type a command name, or "help" for all commands.');
      case "open":
      case "cd":
        if (!argument) return say("Open what? Try: open projects", "bad");
        if (argument === "..") {
          go(here && isSpot(here) ? placeById(here.place)! : null);
          return say("Going back.");
        }
        return target ? visit(target) : missing();
      case "get":
      case "cat":
        if (target) return void get(target);
        return say(argument ? `404: nothing at /${toId(argument)}` : "Read what? Try: GET about", "bad");
      case "skills":
        go(placeById("skills")!);
        return say(
          skillCategories.map((g) => [g.category, ...g.items.map((s) => `  ${s}`)].join("\n")).join("\n"),
        );
      case "/":
        return say("Try /skills, /projects or /contact.");
      case "whois":
        if (argument && !/dhruv/i.test(argument))
          return say(`No match for ${argument}. Try whois dhruv`, "bad");
        return say(WHOIS.map(([label, text]) => label.padEnd(10) + text).join("\n"));
      case "whoami":
        return say("visitor");
      case "map":
      case "home":
        go(null);
        onHome();
        return say("Showing the whole map.");
      case "range":
        close();
        return router.push("/skill-range/");
      case "classic":
        return load("/classic/");
      case "sound": {
        const on = argument ? argument.toLowerCase() !== "off" : !sound;
        setSound(on);
        return say(`Typing sound ${on ? "on" : "off"}.`);
      }
      case "history":
        return say(past.current.map((line, i) => `${String(i + 1).padStart(4)}  ${line}`).join("\n"));
      case "date":
        return say(new Date().toString());
      case "echo":
        return say(argument);
      case "clear":
      case "cls":
        return setLines([]);
      case "exit":
        return close();
      default: {
        const place = targetById(toId(command));
        return place ? visit(place) : say(`${verb}: command not found. Type help.`, "bad");
      }
    }
  }

  /** Commands that need something after them wait for it. */
  const choose = (text: string) => (text.endsWith(" ") ? type(text) : run(text));

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (sound && !e.repeat && !e.ctrlKey && !e.metaKey) {
      if (e.key === "Enter") keySound("enter");
      else if (e.key === "Backspace") keySound("delete");
      else if (e.key === " ") keySound("space");
      else if (e.key.length === 1) keySound("key");
    }
    const atEnd = e.currentTarget.selectionStart === value.length;
    const vertical = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (best && ((e.key === "Tab" && !e.shiftKey) || (e.key === "ArrowRight" && atEnd))) {
      e.preventDefault();
      type(best);
    } else if (best && vertical) {
      e.preventDefault();
      setMark((mark + vertical + found.length) % found.length);
    } else if (best && e.key === "Enter" && (value.startsWith("/") || mark)) {
      e.preventDefault();
      choose(best);
    } else if (best && e.key === "Escape") {
      e.stopPropagation();
      e.nativeEvent.stopImmediatePropagation();
      setQuiet(true);
    } else if (vertical) {
      e.preventDefault();
      cursor.current = Math.max(0, Math.min(past.current.length, cursor.current + vertical));
      setValue(past.current[cursor.current] ?? "");
      setMark(0);
      setQuiet(true);
    }
  }

  function onGrab(e: React.PointerEvent<HTMLElement>) {
    if (big || e.button || (e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = e.currentTarget.parentElement!.getBoundingClientRect();
    grip.current = { x: e.clientX, y: e.clientY, from: moved, box };
  }
  function onDrag(e: React.PointerEvent) {
    if (!grip.current) return;
    const { x, y, from, box } = grip.current;
    // The window stays on the screen.
    const dx = Math.max(-box.left, Math.min(innerWidth - box.right, e.clientX - x));
    const dy = Math.max(-box.top, Math.min(innerHeight - box.bottom, e.clientY - y));
    setMoved([from[0] + dx, from[1] + dy]);
  }
  const onDrop = () => (grip.current = null);

  return (
    <section
      id="term"
      className={`${big ? "big" : ""} ${open ? "open" : ""}`}
      style={big ? undefined : { translate: `${moved[0]}px ${moved[1]}px` }}
      role="dialog"
      aria-label="Terminal"
      inert={!open}
    >
      <header onPointerDown={onGrab} onPointerMove={onDrag} onPointerUp={onDrop} onPointerCancel={onDrop}>
        <button
          className="light"
          style={{ "--c": "#e8695c" } as React.CSSProperties}
          aria-label="Close"
          onClick={() => {
            close();
            setLines(INTRO);
            setBig(false);
            setMoved([0, 0]);
          }}
        />
        <button
          className="light"
          style={{ "--c": "#e6b34d" } as React.CSSProperties}
          aria-label="Minimise"
          onClick={close}
        />
        <button
          className="light"
          style={{ "--c": "#62b36f" } as React.CSSProperties}
          aria-label="Zoom window"
          onClick={() => setBig(!big)}
        />
        <p>visitor@dhruv: ~</p>
        <button id="sound" aria-label="Typing sound" aria-pressed={sound} onClick={() => setSound(!sound)}>
          <Icon name={sound ? "sound" : "mute"} />
        </button>
      </header>
      <div
        id="out"
        role="log"
        ref={out}
        onClick={() => !String(getSelection()) && input.current?.focus({ preventScroll: true })}
      >
        {lines.map((line, i) => (
          <div key={i} className={line.kind}>
            {line.text}
          </div>
        ))}
      </div>
      <div id="menu" role="listbox" aria-label="Suggestions" ref={menu}>
        {found.map(([text, hint], i) => (
          <button
            key={text}
            id={`option-${i}`}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={i === mark}
            className={i === mark ? "at" : ""}
            onClick={() => {
              choose(text);
              input.current?.focus({ preventScroll: true });
            }}
          >
            {text}
            <span>{hint}</span>
          </button>
        ))}
      </div>
      <form
        id="termform"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <label htmlFor="cmd">visitor@dhruv:~$</label>
        <div id="line">
          <span id="ghost" aria-hidden="true">
            <i>{value}</i>
            {rest}
          </span>
          <input
            id="cmd"
            ref={input}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            role="combobox"
            aria-expanded={found.length > 0}
            aria-controls="menu"
            aria-activedescendant={best ? `option-${mark}` : undefined}
            aria-describedby="tip"
            value={value}
            onChange={(e) => type(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>
      </form>
      <p id="tip">Type / for places and skills. Tab completes.</p>
    </section>
  );
}
