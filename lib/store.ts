import { create } from "zustand";
import type { Project, ProjectCategory } from "@/data/portfolio";
import type { Item } from "./zones";

export type Overlay = "terminal" | "otp" | "pause";
export type Mail = { castle: ProjectCategory; code: string };
/** A name tag on its way from the track to the list on the left. */
export type Flight = { item: Item; x: number; y: number };
type Toast = { title: string; text: string };

type State = {
  /** Loading of the 3D world, 0 to 1 */
  progress: number;
  ready: boolean;
  /** WebGL or a download is not available. Pages and terminal still work. */
  failed: boolean;
  mode: "menu" | "run";
  zone: number;
  got: string[];
  flights: Flight[];
  overlay: Overlay | null;
  inboxOpen: boolean;
  mail: Mail | null;
  unread: boolean;
  /** Project the visitor is trying to open */
  wanted: Project | null;
  openCastles: ProjectCategory[];
  toast: Toast | null;
  /** Start-up screen: "pending" until the browser knows whether it was already shown */
  boot: "pending" | "on" | "off";
  /** Typing sound */
  sound: boolean;
  set: (patch: Partial<State>) => void;
  collect: (flight: Flight) => void;
  land: (id: string) => void;
  /** Create a code for the project's castle and put it in the inbox. */
  requestCode: (project: Project) => void;
  /** Open the castle the visitor is standing at. */
  unlock: () => void;
};

const newCode = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useGame = create<State>((set, get) => ({
  progress: 0,
  ready: false,
  failed: false,
  mode: "menu",
  zone: 0,
  got: [],
  flights: [],
  overlay: null,
  inboxOpen: false,
  mail: null,
  unread: false,
  wanted: null,
  openCastles: [],
  toast: null,
  boot: "pending",
  sound: true,
  set,
  collect: (flight) => set((s) => ({ got: [...s.got, flight.item.id], flights: [...s.flights, flight] })),
  land: (id) => set((s) => ({ flights: s.flights.filter((f) => f.item.id !== id) })),
  requestCode: (project) => {
    const current = get().mail;
    const mail =
      current?.castle === project.category ? current : { castle: project.category, code: newCode() };
    set({ wanted: project, mail, unread: true });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      const s = get();
      if (s.wanted !== project || s.openCastles.includes(project.category) || s.inboxOpen) return;
      set({ toast: { title: "New message", text: "Your castle code is here. Tap to read it." } });
      toastTimer = setTimeout(() => set({ toast: null }), 9000);
    }, 600);
  },
  unlock: () => {
    const { wanted, openCastles } = get();
    if (!wanted) return;
    clearTimeout(toastTimer);
    set({
      openCastles: [...new Set([...openCastles, wanted.category])],
      inboxOpen: false,
      unread: false,
      toast: null,
      mail: null,
    });
  },
}));

/** Marks the start-up screen as shown, for as long as this tab is open. */
export const BOOTED_KEY = "booted";

/** Short values kept in this browser only. Storage can be blocked, so every call is guarded. */
export const saved = {
  best(): number {
    try {
      return Number(localStorage.getItem("runner-best")) || 0;
    } catch {
      return 0;
    }
  },
  setBest(metres: number) {
    try {
      localStorage.setItem("runner-best", String(Math.floor(metres)));
    } catch {}
  },
  sound(): boolean {
    try {
      return localStorage.getItem("typing-sound") !== "off";
    } catch {
      return true;
    }
  },
  setSound(on: boolean) {
    try {
      localStorage.setItem("typing-sound", on ? "on" : "off");
    } catch {}
  },
  booted(): boolean {
    try {
      return sessionStorage.getItem(BOOTED_KEY) !== null;
    } catch {
      return false;
    }
  },
  setBooted(shown = true) {
    try {
      if (shown) sessionStorage.setItem(BOOTED_KEY, "1");
      else sessionStorage.removeItem(BOOTED_KEY);
    } catch {}
  },
};

export const prefersCalm = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
