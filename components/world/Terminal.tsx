import { useRouter } from "next/navigation";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/portfolio";
import { apiPath, ROUTES } from "@/lib/api";
import { COMMANDS, pageHint, PLACES, suggest, WHOIS } from "@/lib/commands";
import { keySound } from "@/lib/key-sound";
import { prefersCalm, saved, useGame } from "@/lib/store";
import { ZONES } from "@/lib/zones";

const SHORTCUTS = ["ls", "whois dhruv", ...ZONES.map((z) => `GET /${z.id}`), "play", "clear"];

/** A full page load, which also releases the game. */
const load = (path: string) => {
  window.location.href = path;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** "curl https://site/api/about.json" and "about" both become "/about" */
function toRoute(input: string) {
  const path = input
    .trim()
    .replace(/^curl\s+(-\S+\s+)*/i, "")
    .replace(/^(get|cd|open|cat)\s+/i, "")
    .replace(/^https?:\/\/[^/]+/i, "")
    .toLowerCase()
    .replace(/^\/?api\//, "/")
    .replace(/\.json$/, "")
    .replace(/\/+$/, "");
  return path && !path.startsWith("/") ? `/${path}` : path;
}

/** How many letters differ between two words, for "did you mean". */
function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

const valueClass = (text: string) =>
  text.startsWith('"') ? "string" : /^[-\dtfn]/.test(text) ? "number" : undefined;

/** JSON as coloured lines. */
function paintJson(data: unknown) {
  return JSON.stringify(data, null, 2)
    .split("\n")
    .map((line) => {
      const pair = line.match(/^(\s*)("(?:[^"\\]|\\.)*")(: )(.*)$/);
      if (pair)
        return (
          <>
            {pair[1]}
            <span className="key">{pair[2]}</span>
            {pair[3]}
            <span className={valueClass(pair[4])}>{pair[4]}</span>
          </>
        );
      const [, indent, rest] = line.match(/^(\s*)(.*)$/)!;
      return (
        <>
          {indent}
          <span className={valueClass(rest)}>{rest}</span>
        </>
      );
    });
}

const Prompt = () => (
  <>
    <span className="user">visitor@dhruv</span>:<span className="path">~</span>${" "}
  </>
);

const INTRO: React.ReactNode[] = [
  <>
    <span className="ok">Portfolio API</span>. Every endpoint is a real JSON file, for example{" "}
    {apiPath("/about")}
  </>,
  <span key="hint" className="dim">
    Type <span className="key">ls</span> to see every command, or start typing for suggestions.
  </span>,
  "",
];

type Props = {
  /** Start the runner. Returns false while the 3D world is not there. */
  onPlay: () => boolean;
};

export default function Terminal({ onPlay }: Props) {
  const router = useRouter();
  const open = useGame((s) => s.overlay === "terminal");
  const sound = useGame((s) => s.sound);
  const { set, requestCode, unlock } = useGame.getState();

  const [lines, setLines] = useState(INTRO);
  const [value, setValue] = useState("");
  // Highlighted suggestion, -1 while the visitor has not picked one
  const [picked, setPicked] = useState(-1);
  // Set while the arrow keys walk through earlier commands
  const [recalling, setRecalling] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  // A newer command stops an older answer that is still printing.
  const job = useRef(0);
  // What pressing Enter on an empty line opens
  const next = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);
  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [lines, open, value]);

  const print = (...added: React.ReactNode[]) => setLines((old) => [...old, ...added]);
  const close = () => set({ overlay: null });
  const type = (text: string) => {
    setValue(text);
    setPicked(-1);
    setRecalling(false);
  };
  /** Close the window for good: the next one starts fresh. */
  const quit = () => {
    job.current++;
    next.current = null;
    setLines(INTRO);
    type("");
    close();
  };
  /** Put the window away and keep everything in it. */
  const minimise = () => {
    if (!panel.current || prefersCalm()) return close();
    const animation = panel.current.animate(
      [{}, { transform: "translate(38%, -46%) scale(0.06)", opacity: 0 }],
      { duration: 240, easing: "ease-in", fill: "forwards" },
    );
    // A timer, not the end of the animation: a busy browser can hold animations back.
    setTimeout(() => {
      close();
      animation.cancel();
    }, 240);
  };
  const visit = (route: string) => {
    // The classic site has its own styles, so it gets a full page load.
    if (route === "/classic") return load("/classic/");
    close();
    router.push(`${route}/`);
  };
  const setSound = (on: boolean) => {
    set({ sound: on });
    saved.setSound(on);
    if (on) keySound("enter");
  };

  /** Print an answer line by line. Resolves to false when a newer command took over. */
  async function respond(status: string, body: unknown, type = "application/json") {
    const id = ++job.current;
    print(
      <span className={status.startsWith("200") ? "ok" : "bad"}>HTTP/1.1 {status}</span>,
      <span className="dim">content-type: {type}</span>,
      "",
    );
    const painted = paintJson(body);
    if (prefersCalm()) print(...painted);
    else
      for (const line of painted) {
        if (id !== job.current) return false;
        print(line);
        await wait(18);
      }
    if (id !== job.current) return false;
    print("");
    return true;
  }

  function offer(route: string) {
    const go = () => {
      next.current = null;
      visit(route);
    };
    next.current = go;
    print(<button onClick={go}>Press Enter to open {route}</button>);
  }

  async function fetchRoute(route: string) {
    try {
      const response = await fetch(apiPath(route));
      if (!response.ok) throw new Error(String(response.status));
      const type = response.headers.get("content-type") ?? "application/json";
      if (await respond("200 OK", await response.json(), type)) offer(route);
    } catch {
      await respond("503 Service Unavailable", {
        error: "no_connection",
        hint: "Check your network and try again",
      });
    }
  }

  async function openProject(project: Project) {
    if (useGame.getState().openCastles.includes(project.category))
      return fetchRoute(`/projects/${project.slug}`);
    requestCode(project);
    await respond("423 Locked", {
      error: "castle_locked",
      castle: project.category,
      otp: "sent to your inbox (top right)",
      next: "type the 6-digit code here",
    });
  }

  function openPage(route: string) {
    const project = projects.find((p) => `/projects/${p.slug}` === route);
    if (project && !useGame.getState().openCastles.includes(project.category)) return openProject(project);
    visit(route);
  }

  /** One line of a listing: something to click, then what it does. */
  const row = (text: string, hint: string, act: () => void) => (
    <>
      <button onClick={act}>{text}</button>
      {" ".repeat(Math.max(2, 15 - text.length))}
      <span className="dim">{hint}</span>
    </>
  );
  const listCommands = () => [
    <span key="commands" className="ok">
      Commands
    </span>,
    ...COMMANDS.filter(({ alias }) => !alias).map(({ name, hint, args }) => {
      const other = COMMANDS.find(({ alias }) => alias === name);
      return row(name, other ? `${hint} (or ${other.name})` : hint, () => {
        if (!args) return run(name);
        type(`${name} `);
        input.current?.focus({ preventScroll: true });
      });
    }),
    "",
  ];
  const listPages = (routes: string[]) => [
    <span key="pages" className="ok">
      Pages
    </span>,
    ...routes.map((route) => row(route, pageHint(route), () => run(`GET ${route}`))),
    "",
  ];

  /** Runs a named command. Returns false when the text is not one, so it can be read as a page. */
  function runCommand(verb: string, argument: string): boolean {
    switch (verb) {
      case "clear":
      case "cls":
        setLines([]);
        return true;
      case "exit":
        quit();
        return true;
      case "help":
        print(
          ...listCommands(),
          "Tab completes, arrow keys pick a suggestion or bring back earlier commands.",
          "",
        );
        return true;
      case "ls":
      case "dir": {
        const folder = toRoute(argument);
        if (!folder) print(...listPages([...ZONES.map((z) => `/${z.id}`), ...PLACES]), ...listCommands());
        else {
          const inside = ROUTES.filter((route) => route === folder || route.startsWith(`${folder}/`));
          if (inside.length) print(...listPages(inside));
          else print(<span className="bad">{`${verb}: ${argument}: no such page`}</span>, "");
        }
        return true;
      }
      case "whoami":
        print("visitor (welcome!)", "");
        return true;
      case "whois":
        if (argument && !/dhruv/i.test(argument))
          print(<span className="bad">No match for {argument}. Try whois dhruv</span>, "");
        else
          print(
            ...WHOIS.map(([label, text]) => (
              <Fragment key={label}>
                <span className="key">{label.padEnd(10)}</span>
                {text}
              </Fragment>
            )),
            "",
          );
        return true;
      case "date":
        print(new Date().toString(), "");
        return true;
      case "echo":
        print(argument.replace(/^(["'])(.*)\1$/, "$2"));
        return true;
      case "history":
        print(...history.current.map((text, i) => `${String(i + 1).padStart(4)}  ${text}`), "");
        return true;
      case "sound": {
        const on = argument ? argument.toLowerCase() !== "off" : !useGame.getState().sound;
        setSound(on);
        print(`Typing sound is ${on ? "on" : "off"}`, "");
        return true;
      }
      case "play":
        if (!onPlay())
          print(<span className="bad">The 3D world is not ready. Try again in a moment.</span>, "");
        return true;
      case "range":
        visit("/skill-range");
        return true;
      case "classic":
        visit("/classic");
        return true;
      case "home":
        visit("");
        return true;
      case "reboot":
        saved.setBooted(false);
        load("/");
        return true;
      case "open":
      case "cd": {
        const route = toRoute(argument.replace(/^(~|\.\.?)\/?/, ""));
        if (!route && verb === "cd") visit("");
        else if ([...ROUTES, ...PLACES].includes(route)) openPage(route);
        else if (!route) print("Usage: open /about", "");
        else return false;
        return true;
      }
      case "get":
      case "cat":
        if (argument) return false;
        print(`Usage: ${verb === "get" ? "GET" : verb} /about`, "");
        return true;
    }
    return false;
  }

  async function run(raw: string) {
    const typed = raw.trim();
    type("");
    job.current++;
    const pending = next.current;
    next.current = null;
    print(
      <>
        <Prompt />
        {raw}
      </>,
    );
    if (!typed) return pending?.();
    history.current.push(typed);
    cursor.current = history.current.length;

    const command = typed.replace(/^sudo\s+/i, "");
    if (command.toLowerCase() === "sudo") return print("Usage: sudo whois dhruv", "");
    const [, verb, argument] = command.match(/^(\S+)\s*(.*)$/)!;
    if (runCommand(verb.toLowerCase(), argument)) return;

    const { wanted, mail, openCastles } = useGame.getState();
    if (/^\d{3}\s?\d{3}$/.test(command) && wanted && mail && !openCastles.includes(wanted.category)) {
      if (command.replace(/\s/, "") !== mail.code) {
        await respond("401 Unauthorized", { error: "wrong_code", hint: "Open the inbox at the top right" });
        return;
      }
      unlock();
      if (await respond("200 OK", { castle: wanted.category, unlocked: true }))
        offer(`/projects/${wanted.slug}`);
      return;
    }

    const route = toRoute(command);
    const project = projects.find((p) => `/projects/${p.slug}` === route);
    if (project) return openProject(project);
    if (ROUTES.includes(route)) return fetchRoute(route);
    if (PLACES.includes(route)) return visit(route);

    // A single word that is almost a command
    const close = COMMANDS.map(({ name }) => name).find(
      (name) => editDistance(verb.toLowerCase(), name.toLowerCase()) === 1,
    );
    if (close && !verb.includes("/"))
      return print(
        <span className="bad">{verb}: command not found</span>,
        <button
          onClick={() => {
            type(argument ? `${close} ${argument}` : close);
            input.current?.focus({ preventScroll: true });
          }}
        >
          Did you mean {close}?
        </button>,
        "",
      );

    const near = [...ROUTES].sort((a, b) => editDistance(route, a) - editDistance(route, b))[0];
    if (await respond("404 Not Found", { error: "off_the_track", path: route, did_you_mean: near }))
      print(<button onClick={() => run(`GET ${near}`)}>Try GET {near}</button>);
  }

  const suggestions = open && !recalling ? suggest(value) : [];
  const choice = suggestions[Math.max(0, picked)];
  // The rest of the word, shown in grey after what is typed
  const ghost =
    choice && choice.text.toLowerCase().startsWith(value.toLowerCase())
      ? value + choice.text.slice(value.length)
      : "";

  const accept = (text: string, more: boolean) => {
    if (more) type(text);
    else run(text);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (sound && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === "Enter") keySound("enter");
      else if (e.key === "Backspace") keySound("delete");
      else if (e.key === " ") keySound("space");
      // Phones send no usable key name; those clicks come from the change below.
      else if (e.key.length === 1 || e.key === "Tab" || e.key.startsWith("Arrow")) keySound("key");
    }
    const atEnd = e.currentTarget.selectionStart === value.length;
    if (choice && ((e.key === "Tab" && !e.shiftKey) || (e.key === "ArrowRight" && atEnd))) {
      e.preventDefault();
      type(choice.text);
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const step = e.key === "ArrowUp" ? -1 : 1;
      if (suggestions.length) {
        // The first one is already highlighted, so Down moves to the second.
        const from = Math.max(0, picked);
        setPicked((from + step + suggestions.length) % suggestions.length);
        return;
      }
      cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + step));
      const earlier = history.current[cursor.current] ?? "";
      setValue(earlier);
      setRecalling(earlier !== "");
    }
  };

  return (
    <div className="over top" hidden={!open} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div
        className="terminal"
        ref={panel}
        data-zoomed={zoomed}
        role="dialog"
        aria-modal="true"
        aria-label="Terminal"
      >
        <div className="bar" onDoubleClick={(e) => e.target === e.currentTarget && setZoomed(!zoomed)}>
          <div className="lights">
            <button className="red" aria-label="Close terminal" onClick={quit}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3.5 3.5l5 5M8.5 3.5l-5 5" />
              </svg>
            </button>
            <button className="yellow" aria-label="Minimise terminal" onClick={minimise}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2.8 6h6.4" />
              </svg>
            </button>
            <button
              className="green"
              aria-label={zoomed ? "Restore terminal size" : "Make terminal full size"}
              onClick={() => setZoomed(!zoomed)}
            >
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M6 2.8v6.4M2.8 6h6.4" />
              </svg>
            </button>
          </div>
          <span>visitor@dhruv: ~</span>
          <button
            className="mute"
            aria-label="Typing sound"
            aria-pressed={sound}
            onClick={() => setSound(!sound)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z" />
              <path d={sound ? "M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" : "M16 9.5l5 5M21 9.5l-5 5"} />
            </svg>
          </button>
        </div>
        <div
          className="scroll"
          ref={scroll}
          onClick={(e) => {
            const link = (e.target as HTMLElement).closest("button");
            if (!link && !String(getSelection())) input.current?.focus({ preventScroll: true });
          }}
        >
          <div className="log" aria-live="polite">
            {lines.map((line, i) => (
              <div key={i}>
                <Fragment>{line}</Fragment>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (picked >= 0 && choice) accept(choice.text, choice.more);
              else run(value);
            }}
          >
            <label htmlFor="terminal-command">
              <Prompt />
            </label>
            <div className="entry-line">
              <div className="ghost" aria-hidden="true">
                {ghost}
              </div>
              <input
                id="terminal-command"
                ref={input}
                value={value}
                onChange={(e) => {
                  if (sound && matchMedia("(pointer: coarse)").matches)
                    keySound(e.target.value.length < value.length ? "delete" : "key");
                  type(e.target.value);
                }}
                onKeyDown={onKeyDown}
                role="combobox"
                aria-expanded={suggestions.length > 0}
                aria-controls="terminal-suggestions"
                aria-autocomplete="list"
                aria-activedescendant={picked >= 0 && choice ? `terminal-suggestion-${picked}` : undefined}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
              />
            </div>
          </form>
        </div>
        <ul
          className="suggest"
          id="terminal-suggestions"
          role="listbox"
          aria-label="Suggestions"
          hidden={!suggestions.length}
        >
          {suggestions.map((s, i) => (
            <li
              key={s.text}
              id={`terminal-suggestion-${i}`}
              role="option"
              aria-selected={s === choice}
              // Keep typing focus in the command line
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => accept(s.text, s.more)}
            >
              <b>{s.text}</b>
              <span>{s.hint}</span>
              {s === choice && <kbd>Tab</kbd>}
            </li>
          ))}
        </ul>
        <div className="shortcuts">
          {SHORTCUTS.map((command) => (
            <button key={command} onClick={() => run(command)}>
              {command}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
