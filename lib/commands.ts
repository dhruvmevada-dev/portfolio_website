import { experience, projects, site } from "@/data/portfolio";
import { ROUTES } from "./api";
import { ITEMS, zoneById } from "./zones";

/** Pages that open from the terminal but have no JSON of their own. */
export const PLACES = ["/skill-range", "/sections", "/classic"];
const OPENABLE = [...ROUTES, ...PLACES];

export type Command = {
  name: string;
  hint: string;
  /** What can follow the command. Without this it runs on its own. */
  args?: string[];
  /** Another name for this command: suggested, but not given its own row in a listing */
  alias?: string;
};

/** Every terminal command. "ls", "help" and the suggestions are all built from this list. */
export const COMMANDS: Command[] = [
  { name: "help", hint: "list every command" },
  { name: "ls", hint: "list pages and commands" },
  { name: "dir", hint: "same as ls", alias: "ls" },
  { name: "GET", hint: "read a page as JSON", args: ROUTES },
  { name: "cat", hint: "same as GET", args: ROUTES, alias: "GET" },
  { name: "open", hint: "open a page", args: OPENABLE },
  { name: "cd", hint: "same as open", args: OPENABLE, alias: "open" },
  { name: "whois", hint: "who is Dhruv?", args: ["dhruv"] },
  { name: "whoami", hint: "who are you?" },
  { name: "play", hint: "start the runner" },
  { name: "range", hint: "open the skill range" },
  { name: "classic", hint: "open the classic site" },
  { name: "home", hint: "back to the start screen" },
  { name: "sound", hint: "typing sound on or off", args: ["on", "off"] },
  { name: "history", hint: "commands you typed" },
  { name: "date", hint: "date and time" },
  { name: "echo", hint: "print some text", args: [] },
  { name: "clear", hint: "clear the screen" },
  { name: "cls", hint: "same as clear", alias: "clear" },
  { name: "reboot", hint: "play the start-up again" },
  { name: "exit", hint: "close the terminal" },
];

/** Used by the start-up screen and the whois command. */
export const WHOIS: [string, string][] = [
  ["name", site.name],
  ["role", site.role],
  ["based in", site.location],
  ["studios", String(experience.length)],
  ["projects", String(projects.length)],
  ["skills", String(ITEMS.filter((item) => item.id.startsWith("skills")).length)],
  ["status", "open to work"],
];

export const pageHint = (route: string) =>
  projects.find((p) => `/projects/${p.slug}` === route)?.title ??
  zoneById(route.slice(1))?.line ??
  { "/skill-range": "Blast the skills", "/sections": "All sections", "/classic": "One-page site" }[route] ??
  "";

export type Suggestion = {
  text: string;
  hint: string;
  /** Needs more typing before it can run */ more: boolean;
};

/** What the visitor may be typing, best match first. */
export function suggest(value: string): Suggestion[] {
  const [, sudo, typed] = value.match(/^(sudo\s+)?(.*)$/i)!;
  const prefix = sudo ?? "";
  if (!typed) return [];

  const withArgument = typed.match(/^(\S+)\s+(.*)$/);
  const found: Suggestion[] = [];
  if (withArgument) {
    const [, verb, argument] = withArgument;
    const command = COMMANDS.find((c) => c.name.toLowerCase() === verb.toLowerCase());
    const start = value.slice(0, value.length - argument.length);
    for (const option of matching(command?.args ?? [], argument))
      found.push({ text: start + option.text, hint: option.hint, more: false });
  } else {
    for (const { name, hint, args } of COMMANDS)
      if (name.toLowerCase().startsWith(typed.toLowerCase()))
        found.push({ text: prefix + name + (args ? " " : ""), hint, more: Boolean(args) });
    for (const option of matching(ROUTES, typed))
      found.push({ text: prefix + option.text, hint: option.hint, more: false });
  }
  // Nothing to suggest once the whole command is there.
  const done = found.some((s) => s.text.trim().toLowerCase() === value.trim().toLowerCase() && !s.more);
  return done ? [] : found.slice(0, 6);
}

/** Options that start with the text, then ones with a later part that does ("smart" finds Smart Bunny). */
function matching(options: string[], typed: string) {
  const slash = typed.startsWith("/");
  const wanted = typed.toLowerCase().replace(/^\//, "");
  const plain = (option: string) => option.replace(/^\//, "");
  const starts = options.filter((option) => plain(option).startsWith(wanted));
  const inside = options.filter(
    (option) =>
      !starts.includes(option) && wanted && option.split("/").some((part) => part.startsWith(wanted)),
  );
  return [...starts, ...inside].map((option) => ({
    text: slash ? option : plain(option),
    hint: option.startsWith("/") ? pageHint(option) : "",
  }));
}
