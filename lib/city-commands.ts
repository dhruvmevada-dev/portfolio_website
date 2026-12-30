import { isSpot, PLACES, SPOTS, type Target } from "./city";

/** Commands of the terminal. A trailing space means it needs something after it. */
export const VERBS: [text: string, hint: string][] = [
  ["help", "list commands"],
  ["ls", "list places"],
  ["skills", "print every skill"],
  ["open ", "open a place"],
  ["GET ", "read a place as JSON"],
  ["whois dhruv", "who is Dhruv?"],
  ["map", "show the whole map"],
  ["range", "play the skill range"],
  ["classic", "open the classic site"],
  ["sound ", "typing sound on or off"],
  ["history", "commands you typed"],
  ["clear", "clear the screen"],
  ["exit", "close the terminal"],
];

const TARGETS: Target[] = [...PLACES, ...SPOTS];
const hintOf = (t: Target) =>
  !isSpot(t)
    ? t.title
    : t.place === "skills"
      ? "Skills"
      : `${PLACES.find((p) => p.id === t.place)!.name}: ${t.name}`;
const IDS = TARGETS.map((t): [string, string] => [t.id, hintOf(t)]);

/** Options that start with the text, then ones that have it anywhere in the name. */
function match(list: [string, string][], typed: string) {
  const starts = list.filter(([text]) => text.toLowerCase().startsWith(typed));
  const inside = list.filter(
    (o) => typed && !starts.includes(o) && `${o[0]} ${o[1]}`.toLowerCase().includes(typed),
  );
  return [...starts, ...inside];
}

/** What the visitor may be typing, best match first. */
export function suggest(value: string): [text: string, hint: string][] {
  const typed = value.toLowerCase();
  const after = value.match(/^((?:sudo\s+)?(?:open|cd|get|cat|ls)\s+)\/?(.*)$/i);
  let found: [string, string][];
  if (!value) return [];
  if (value.startsWith("/")) {
    const short = VERBS.filter(([text]) =>
      ["help", "map", "range", "classic", "clear", "exit"].includes(text),
    );
    found = match([...IDS, ...short], typed.slice(1)).map(([text, hint]) => [`/${text}`, hint]);
  } else if (after) found = match(IDS, after[2].toLowerCase()).map(([text, hint]) => [after[1] + text, hint]);
  else if (/^sound\s/i.test(value))
    found = [["sound on", ""] as [string, string], ["sound off", ""] as [string, string]].filter(([text]) =>
      text.startsWith(typed),
    );
  else found = VERBS.filter(([text]) => text.toLowerCase().startsWith(typed));
  // Nothing to suggest once the whole command is there.
  return found.some(([text]) => text.toLowerCase() === typed) ? [] : found;
}

/** "/projects/smart-bunny/", "Smart Bunny" and "smart-bunny" are the same place. */
export const toId = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/\/+$/, "")
    .replace(/^.*[/#]/, "");
