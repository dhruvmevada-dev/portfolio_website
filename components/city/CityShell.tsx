"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { hrefOf, isSpot, placeById, PLACES, read, targetById, type Target } from "@/lib/city";
import { useCity } from "@/lib/city-store";
import { prefersCalm, saved } from "@/lib/store";
import FullPage from "./FullPage";
import Icon from "./icons";
import Lock, { Inbox } from "./Lock";
import Panel from "./Panel";
import { Go, type City } from "./parts";
import Terminal from "./Terminal";

declare global {
  interface Window {
    /** The running city, for automated checks in development */
    __city?: City;
  }
}

/** Holds the 3D city and everything around it. It lives in the layout, so the map never reloads. */
export default function CityShell({ className, children }: { className: string; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const picked = useCity((s) => s.spot);
  const terminal = useCity((s) => s.terminal);
  const locked = useCity((s) => s.locked !== null);
  const unread = useCity((s) => s.unread);

  const { target, full } = read(pathname);
  const place = target ? (isSpot(target) ? placeById(target.place) : target) : undefined;
  const spot =
    target && isSpot(target) ? target : full ? undefined : place?.spots.find((s) => s.id === picked);
  const here = spot ?? place;

  const map = useRef<HTMLElement>(null);
  const [city, setCity] = useState<City | null>(null);
  const [failed, setFailed] = useState(false);
  const [lastFull, setLastFull] = useState<Target | null>(null);
  if (full && lastFull !== target) setLastFull(target);

  const go = useCallback(
    (to: Target | null) => {
      useCity.setState({ spot: to && isSpot(to) ? to.id : "" });
      router.push(hrefOf(to), { scroll: false });
    },
    [router],
  );

  // The part of the address after #: on arrival, on a new page, and on back and forward.
  useEffect(() => {
    const readHash = () => useCity.setState({ spot: window.location.hash.slice(1) });
    readHash();
    addEventListener("popstate", readHash);
    addEventListener("hashchange", readHash);
    return () => {
      removeEventListener("popstate", readHash);
      removeEventListener("hashchange", readHash);
    };
  }, [pathname]);

  useEffect(() => useCity.setState({ sound: saved.sound() }), []);

  // Load the city after the page itself is on screen.
  useEffect(() => {
    let cancelled = false;
    let current: City | null = null;
    let timer: ReturnType<typeof setTimeout>;

    const stop = () => {
      current?.dispose();
      current = null;
      setCity(null);
      delete window.__city;
    };
    const start = async (lite: boolean) => {
      try {
        const { createCity } = await import("@/game/city/city");
        if (cancelled) return;
        current = createCity({
          host: map.current!,
          places: PLACES,
          calm: prefersCalm(),
          lite,
          events: {
            pick: (id: string) => go(targetById(id) ?? null),
            // Out of graphics memory: start again with lighter effects, and give up if that fails too.
            lost: () => {
              stop();
              if (lite) setFailed(true);
              else timer = setTimeout(() => start(true), 1500);
            },
          },
        });
        window.__city = current;
        setCity(current);
      } catch (error) {
        if (cancelled) return;
        console.error("The 3D city could not start.", error);
        setFailed(true);
      }
    };
    // Waiting a moment keeps React's double start in development from loading it twice.
    timer = setTimeout(() => start(false), 50);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      stop();
    };
  }, [go]);

  useEffect(() => city?.show(here?.id ?? null), [city, here]);
  useEffect(() => city?.setReading(full), [city, full]);
  useEffect(() => city?.setTyping(terminal), [city, terminal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useCity.getState();
      if (s.locked) return; // the dialog closes itself
      if (e.key === "/" && !(e.target as HTMLElement).closest("input")) {
        e.preventDefault();
        s.set({ terminal: true, inbox: false, slashes: s.slashes + 1 });
      } else if (e.key === "Escape") {
        if (s.inbox) s.set({ inbox: false });
        else if (s.terminal) s.set({ terminal: false });
        else if (full) go(here!);
        else if (here) go(spot ? place! : null);
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [full, go, here, place, spot]);

  return (
    <div className={className} data-reading={full ? "" : undefined}>
      <main
        id="map"
        ref={map}
        tabIndex={0}
        inert={full}
        aria-label="Map of the portfolio. Drag or use the arrow keys to move, plus and minus to zoom."
      >
        <div id="pins">
          <svg id="lines" aria-hidden="true">
            {PLACES.flatMap((p) =>
              p.spots.map((s) => <path key={s.id} data-line={s.id} className={s === spot ? "on" : ""} />),
            )}
          </svg>
          {PLACES.flatMap((p) => [
            <Go key={p.id} to={p} data-pin={p.id} className="pin" draggable={false} prefetch={false}>
              <span>{p.name}</span>
            </Go>,
            ...p.spots.map((s, i) => (
              <Go
                key={s.id}
                to={s}
                data-pin={s.id}
                className={`pin item ${i % 2 ? "" : "l"} ${s === spot ? "on" : ""}`}
                draggable={false}
                prefetch={false}
              >
                <span>{s.name}</span>
              </Go>
            )),
          ])}
        </div>
        <div id="wait" className={city ? "off" : ""} role="status">
          {failed
            ? "This browser could not draw the map. Everything is still in the menu, the panel and the terminal."
            : !city && "Turning on the city lights"}
        </div>
      </main>
      <nav id="nav" aria-label="Sections" inert={full}>
        {PLACES.map((p) => (
          <Go key={p.id} to={p} className={p === place ? "on" : ""} aria-current={p === place || undefined}>
            {p.name}
          </Go>
        ))}
      </nav>
      <Panel city={city} place={place} spot={spot} inert={full} />
      <div id="tools" inert={full} style={{ visibility: terminal ? "hidden" : undefined }}>
        <div className="zoom">
          <button aria-label="Zoom in" onClick={() => city?.zoom(0.72)}>
            <Icon name="plus" />
          </button>
          <button aria-label="Zoom out" onClick={() => city?.zoom(1.38)}>
            <Icon name="minus" />
          </button>
          <button
            id="home"
            aria-label="Show the whole map"
            onClick={() => (here ? go(null) : city?.recentre())}
          >
            <Icon name="fit" />
          </button>
        </div>
        <div id="dock">
          <pre aria-hidden="true">{"$ whois dhruv\nFlutter & Unity\ndeveloper"}</pre>
          <div>
            <button
              className="btn"
              id="openterm"
              aria-label="Open terminal"
              onClick={() => useCity.setState({ terminal: true, inbox: false })}
            >
              <Icon name="prompt" />
              Terminal
            </button>
            <button
              id="mailbtn"
              aria-label={unread ? "Inbox, new message" : "Inbox"}
              onClick={() => useCity.setState((s) => ({ inbox: !s.inbox, unread: false }))}
            >
              <Icon name="mail" />
              {unread && <i />}
            </button>
          </div>
        </div>
      </div>
      <FullPage city={city} target={lastFull} open={full} />
      <Terminal here={here ?? null} go={go} onHome={() => city?.recentre()} />
      <Lock />
      {!locked && <Inbox />}
      {children}
    </div>
  );
}
