import { useRouter } from "next/navigation";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { projects, type Project } from "@/data/portfolio";
import { apiPath, ROUTES } from "@/lib/api";
import { prefersCalm, useGame } from "@/lib/store";
import { ZONES } from "@/lib/zones";

const COMMANDS = ["help", "ls", "whoami", "clear", "exit"];
const SHORTCUTS = ["help", ...ZONES.map((z) => `GET /${z.id}`), "ls", "clear"];
const HELP = `GET /about      ask for a page as JSON (curl works too)
ls              list every endpoint
clear           clear the screen
exit            close the terminal

Tab completes. Up and down bring back earlier commands.`;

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

/** The rest of the word being typed, or an empty string. */
function complete(value: string) {
  const [, verb = "", word] = value.match(/^((?:get|curl|open|cd|cat)\s+)?(.*)$/i) ?? [];
  if (!word) return "";
  const match = [...ROUTES, ...(verb ? [] : COMMANDS)].find(
    (option) => option.startsWith(word.toLowerCase()) && option !== word.toLowerCase(),
  );
  return match ? value + match.slice(word.length) : "";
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

export default function Terminal() {
  const router = useRouter();
  const open = useGame((s) => s.overlay === "terminal");
  const { set, requestCode, unlock } = useGame.getState();

  const [lines, setLines] = useState<React.ReactNode[]>([
    <>
      <span className="ok">Portfolio API</span>. Every endpoint is a real JSON file, for example{" "}
      {apiPath("/about")}
    </>,
    <span key="hint" className="dim">
      Request a page with <span className="key">GET /about</span>, or type <span className="key">help</span>.
    </span>,
    "",
  ]);
  const [value, setValue] = useState("");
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
  }, [lines, open]);

  const print = (...added: React.ReactNode[]) => setLines((old) => [...old, ...added]);
  const close = () => set({ overlay: null });
  const visit = (route: string) => {
    close();
    router.push(`${route}/`);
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

  async function run(raw: string) {
    const command = raw.trim();
    setValue("");
    job.current++;
    const pending = next.current;
    next.current = null;
    print(
      <>
        <Prompt />
        {raw}
      </>,
    );
    if (!command) return pending?.();
    history.current.push(command);
    cursor.current = history.current.length;

    switch (command.toLowerCase()) {
      case "clear":
        return setLines([]);
      case "exit":
        return close();
      case "whoami":
        return print("visitor (welcome!)");
      case "help":
        return print(HELP, "");
      case "ls":
        return print(
          ...ROUTES.map((route) => (
            <button key={route} onClick={() => run(`GET ${route}`)}>
              {route}
            </button>
          )),
          "",
        );
    }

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

    const near = [...ROUTES].sort((a, b) => editDistance(route, a) - editDistance(route, b))[0];
    if (await respond("404 Not Found", { error: "off_the_track", path: route, did_you_mean: near }))
      print(<button onClick={() => run(`GET ${near}`)}>Try GET {near}</button>);
  }

  const suggestion = complete(value);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const atEnd = e.currentTarget.selectionStart === value.length;
    if (suggestion && ((e.key === "Tab" && !e.shiftKey) || (e.key === "ArrowRight" && atEnd))) {
      e.preventDefault();
      setValue(suggestion);
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const step = e.key === "ArrowUp" ? -1 : 1;
      cursor.current = Math.max(0, Math.min(history.current.length, cursor.current + step));
      setValue(history.current[cursor.current] ?? "");
    }
  };

  return (
    <div className="over top" hidden={!open} onPointerDown={(e) => e.target === e.currentTarget && close()}>
      <div className="terminal" role="dialog" aria-modal="true" aria-label="Terminal">
        <div className="bar">
          <i style={{ background: "#ff6058" }} />
          <i style={{ background: "#ffbd2e" }} />
          <i style={{ background: "#29c941" }} />
          <span>visitor@dhruv: ~</span>
          <button onClick={close}>Close</button>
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
              run(value);
            }}
          >
            <label htmlFor="terminal-command">
              <Prompt />
            </label>
            <div className="entry-line">
              <div className="ghost" aria-hidden="true">
                {suggestion}
              </div>
              <input
                id="terminal-command"
                ref={input}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={onKeyDown}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
              />
            </div>
          </form>
        </div>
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
