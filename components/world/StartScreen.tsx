import Link from "next/link";
import { site } from "@/data/portfolio";
import { useGame } from "@/lib/store";
import { ZONES } from "@/lib/zones";
import { ZoneIcon } from "./icons";
import { vars } from "./theme";

type Props = {
  hidden: boolean;
  /** The name is the page heading only on the home page */
  heading: boolean;
  inert: boolean;
  onPlay: () => void;
  onPick: (index: number) => void;
};

export default function StartScreen({ hidden, heading, inert, onPlay, onPick }: Props) {
  const { progress, ready, failed, zone, set } = useGame();
  const Name = heading ? "h1" : "p";
  let letter = 0;

  return (
    <div className="start" hidden={hidden} inert={inert}>
      <nav className="skip-nav" aria-label="All sections">
        {ZONES.map((z) => (
          <Link key={z.id} href={`/${z.id}/`}>
            {z.name}
          </Link>
        ))}
        {/* A full page load, so the game is released and the other design's styles stand alone */}
        <a href="/classic/">Classic site</a>
      </nav>
      <div className="hero">
        <Name className="name" aria-label={site.name}>
          {site.name.split(" ").map((word) => (
            <span key={word} aria-hidden="true">
              {[...word].map((char, i) => (
                <i key={i} style={{ animationDelay: `${letter++ * 0.045}s` }}>
                  {char}
                </i>
              ))}
            </span>
          ))}
        </Name>
        <p className="role">{site.role}</p>
        <div className="row">
          {ready ? (
            <button className="btn primary" onClick={onPlay}>
              Play
            </button>
          ) : failed ? (
            <Link className="btn primary" href="/sections/">
              Look inside
            </Link>
          ) : (
            <div className="loading" role="status">
              Loading the world
              <span>
                <b style={{ width: `${Math.max(3, progress * 100)}%` }} />
              </span>
            </div>
          )}
          <button className="btn" onClick={() => set({ overlay: "terminal", inboxOpen: false })}>
            Open terminal
          </button>
          <Link className="btn" href="/skill-range/">
            Skill range
          </Link>
          <a className="btn" href="/classic/">
            Skip game
          </a>
        </div>
      </div>
      {!failed && (
        <div className="worlds" role="group" aria-label="Choose where to start">
          {ZONES.map((z) => (
            <button
              key={z.id}
              style={vars({ "--w": z.c })}
              aria-label={`Start at ${z.name}`}
              aria-pressed={z.i === zone}
              disabled={!ready}
              onClick={() => onPick(z.i)}
            >
              <ZoneIcon id={z.id} />
              <span>{z.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
