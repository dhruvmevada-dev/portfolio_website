"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Game, Tip } from "@/game/engine";
import { prefersCalm, saved, useGame } from "@/lib/store";
import { ZONES, zoneById, type ZoneId } from "@/lib/zones";
import BootScreen from "./BootScreen";
import Hud, { type HudHandle, type Title } from "./Hud";
import Inbox from "./Inbox";
import OtpGate from "./OtpGate";
import PauseMenu from "./PauseMenu";
import StartScreen from "./StartScreen";
import Terminal from "./Terminal";
import Tools from "./Tools";

declare global {
  interface Window {
    /** The running game, for automated checks in development */
    __game?: Game;
  }
}

/**
 * Holds the 3D game and everything that floats above it. It lives in the layout, so the game keeps
 * its place while the visitor opens a section page and comes back.
 */
export default function WorldShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const home = pathname === "/";

  const mode = useGame((s) => s.mode);
  const ready = useGame((s) => s.ready);
  const overlay = useGame((s) => s.overlay);
  const booting = useGame((s) => s.boot === "on");
  const set = useGame((s) => s.set);
  // The start-up screen belongs to a page load that lands on the home page.
  const [landedHome] = useState(home);

  const stage = useRef<HTMLDivElement>(null);
  const iris = useRef<HTMLDivElement>(null);
  const hud = useRef<HudHandle>(null);
  const game = useRef<Game | null>(null);
  const [title, setTitle] = useState<Title | null>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  // Set while walking through a door, until the page behind it has opened
  const [entering, setEntering] = useState(false);

  // The start-up effect runs once, so it reads the latest values from here.
  const firstZone = useRef(zoneById(pathname.split("/")[1])?.i ?? 0);

  const openDoor = useCallback(
    async (id: ZoneId) => {
      const zone = zoneById(id);
      if (!zone) return;
      if (iris.current && !prefersCalm()) {
        iris.current.style.setProperty("--c", zone.c);
        const animation = iris.current.animate(
          [{ clipPath: "circle(0 at 50% 55%)" }, { clipPath: "circle(120% at 50% 55%)" }],
          { duration: 480, easing: "ease-in", fill: "forwards" },
        );
        await animation.finished.catch(() => {});
      }
      setEntering(true);
      router.push(`/${id}/`);
    },
    [router],
  );

  // The page has changed: the door is done.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setEntering(false);
  }
  useEffect(() => {
    iris.current?.getAnimations().forEach((animation) => animation.cancel());
  }, [pathname]);
  // Never leave the visitor stuck if a page does not load.
  useEffect(() => {
    if (!entering) return;
    const timer = setTimeout(() => {
      iris.current?.getAnimations().forEach((animation) => animation.cancel());
      setEntering(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, [entering]);

  useEffect(() => {
    set({ sound: saved.sound(), ...(landedHome ? {} : { boot: "off" }) });
  }, [landedHome, set]);

  // Load the game after the page itself is on screen.
  useEffect(() => {
    let cancelled = false;
    let current: Game | null = null;
    const container = stage.current;
    let timer: ReturnType<typeof setTimeout>;

    /** Out of graphics memory: start again with lighter effects, and give up if that fails too. */
    const recover = (instance: Game | null, lite: boolean) => {
      if (cancelled || !instance || current !== instance) return;
      instance.dispose();
      current = null;
      game.current = null;
      setTitle(null);
      setTip(null);
      const { overlay: open } = useGame.getState();
      set({
        ready: false,
        progress: 0,
        mode: "menu",
        flights: [],
        failed: lite,
        overlay: open === "pause" ? null : open,
      });
      // Give the driver a moment to free the old memory.
      if (!lite) timer = setTimeout(() => boot(true), 1500);
    };

    const boot = async (lite: boolean) => {
      let instance: Game | null = null;
      try {
        const styles = getComputedStyle(container!);
        const family = (name: string) => styles.getPropertyValue(name).trim() || "sans-serif";
        const displayFont = family("--font-game");
        const bodyFont = family("--font-text");
        const [{ Game: GameClass }] = await Promise.all([
          import("@/game/engine"),
          Promise.race([
            Promise.all([
              document.fonts.load(`700 40px ${displayFont}`),
              document.fonts.load(`700 30px ${bodyFont}`),
            ]),
            new Promise((resolve) => setTimeout(resolve, 2500)),
          ]).catch(() => {}),
        ]);
        if (cancelled) return;
        instance = new GameClass({
          lite,
          calm: prefersCalm(),
          displayFont,
          bodyFont,
          events: {
            progress: (progress) => set({ progress }),
            score: (xp, metres, lap) => hud.current?.score(xp, metres, lap),
            zone: (zone) => set({ zone }),
            title: (heading, text, colour) =>
              setTitle((t) => ({ id: (t?.id ?? 0) + 1, heading, text, colour })),
            tip: setTip,
            collect: (item, x, y) => useGame.getState().collect({ item, x, y }),
            door: openDoor,
            lost: () => recover(instance, lite),
          },
        });
        current = instance;
        container!.append(instance.canvas);
        instance.canvas.setAttribute(
          "aria-label",
          "Runner game. Arrow keys move, jump and slide. Every section is also available from the menu.",
        );
        instance.canvas.setAttribute("role", "img");
        game.current = instance;
        window.__game = instance;
        await instance.boot(firstZone.current);
        if (!cancelled && current === instance) set({ ready: true, zone: firstZone.current });
      } catch (error) {
        if (cancelled || (instance && current !== instance)) return;
        console.error("The 3D world could not start.", error);
        current?.dispose();
        current = null;
        game.current = null;
        set({ failed: true });
      }
    };
    // Waiting a moment keeps React's double start in development from loading the game twice.
    timer = setTimeout(() => boot(matchMedia("(pointer: coarse)").matches), 50);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      current?.dispose();
      game.current = null;
      set({ ready: false, progress: 0, mode: "menu" });
    };
  }, [openDoor, set]);

  const paused = !home || overlay !== null || entering || booting;
  useEffect(() => {
    game.current?.setPaused(paused);
  }, [paused, ready]);

  // Have every section ready, so doors open at once.
  useEffect(() => {
    if (!ready) return;
    for (const zone of ZONES) router.prefetch(`/${zone.id}/`);
  }, [ready, router]);

  const play = useCallback(() => {
    if (!game.current) return;
    set({ mode: "run", got: [], flights: [], overlay: null });
    (document.activeElement as HTMLElement | null)?.blur();
    game.current.play();
  }, [set]);

  /** From the terminal: start a run, or go back to the one in progress. False while still loading. */
  const playFromTerminal = () => {
    if (!game.current || !ready) return false;
    if (!home) router.push("/");
    if (mode === "run") set({ overlay: null });
    else play();
    return true;
  };

  const pick = (index: number) => {
    set({ zone: index });
    game.current?.pick(index);
  };

  const keepBest = () => {
    if (game.current) saved.setBest(Math.max(saved.best(), game.current.metres));
  };

  const pause = useCallback(() => {
    const s = useGame.getState();
    if (s.mode !== "run" || s.overlay || window.location.pathname !== "/") return;
    keepBest();
    set({ overlay: "pause" });
  }, [set]);

  const quit = () => {
    keepBest();
    const zone = game.current?.menu() ?? 0;
    setTitle(null);
    set({ overlay: null, mode: "menu", zone, flights: [] });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useGame.getState();
      if (e.key === "Escape") {
        if (s.inboxOpen) set({ inboxOpen: false });
        else if (s.overlay) set({ overlay: null });
        else if (!home)
          router.push(pathname.startsWith("/projects/") && pathname !== "/projects/" ? "/projects/" : "/");
        else pause();
      } else if (e.key === "/" && !(e.target as HTMLElement).closest("input") && !s.overlay) {
        e.preventDefault();
        set({ overlay: "terminal", inboxOpen: false });
      }
    };
    const onHide = () => document.hidden && pause();
    addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [home, pathname, pause, router, set]);

  return (
    <>
      <div className="stage" ref={stage} data-ready={ready} inert={!home || overlay !== null} />
      <StartScreen
        hidden={mode === "run" || booting}
        heading={home}
        inert={!home || overlay !== null}
        onPlay={play}
        onPick={pick}
      />
      {mode === "run" && <Hud ref={hud} title={title} tip={tip} inert={!home || overlay !== null} />}
      <div ref={iris} className="iris" aria-hidden="true" />
      <div inert={overlay !== null}>{children}</div>
      <OtpGate />
      <Terminal onPlay={playFromTerminal} />
      <PauseMenu onQuit={quit} distance={() => game.current?.metres ?? 0} />
      {!booting && <Tools onPause={pause} canPause={mode === "run" && home} />}
      <Inbox />
      {landedHome && <BootScreen />}
    </>
  );
}
