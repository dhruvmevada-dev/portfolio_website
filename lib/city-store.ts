import { create } from "zustand";
import type { Spot } from "./city";

type State = {
  /** The light picked on the current landmark, kept in the address after # */
  spot: string;
  terminal: boolean;
  /** Counts presses of the / key, which opens the terminal with a slash already typed */
  slashes: number;
  /** Typing sound */
  sound: boolean;
  /** Project whose lock is on screen */
  locked: Spot | null;
  /** The last code sent to the demo inbox, and the project it opens */
  mail: { code: string; spot: Spot } | null;
  unread: boolean;
  inbox: boolean;
  /** One code opens every project page for this visit. */
  unlocked: boolean;
  set: (patch: Partial<State>) => void;
  /** Lock a project page and send a code for it. */
  ask: (spot: Spot) => void;
};

/** Made in the browser: this lock is part of the show, not security. */
const newCode = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));

export const useCity = create<State>((set) => ({
  spot: "",
  terminal: false,
  slashes: 0,
  sound: true,
  locked: null,
  mail: null,
  unread: false,
  inbox: false,
  unlocked: false,
  set,
  ask: (spot) => set({ locked: spot, mail: { code: newCode(), spot }, unread: true, inbox: false }),
}));
