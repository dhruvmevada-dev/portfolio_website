import Link from "next/link";
import { useEffect, useRef } from "react";
import type { createCity } from "@/game/city/city";
import { hrefOf, isSpot, type Spot, type Target } from "@/lib/city";
import { useCity } from "@/lib/city-store";
import Icon from "./icons";

export type City = ReturnType<typeof createCity>;

const plainClick = (e: React.MouseEvent) =>
  !e.defaultPrevented && !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

type GoProps = Omit<React.ComponentProps<typeof Link>, "href"> & { to: Target | null };

/** A link to a place on the map. The part after # is not something the router reports, so it is stored. */
export function Go({ to, ...rest }: GoProps) {
  return (
    <Link
      {...rest}
      href={hrefOf(to)}
      scroll={false}
      onClick={(e) => plainClick(e) && useCity.setState({ spot: to && isSpot(to) ? to.id : "" })}
    />
  );
}

/** Opens a full page. Project pages ask for the code first. */
export function OpenPage({ target }: { target: Target }) {
  const locked = useCity((s) => !s.unlocked) && isSpot(target) && target.project !== undefined;
  return (
    <Link
      className="btn"
      id="openpage"
      href={target.page!}
      scroll={false}
      onClick={(e) => {
        if (!locked || !plainClick(e)) return;
        e.preventDefault();
        useCity.getState().ask(target as Spot);
      }}
    >
      {locked && <Icon name="lock" />}
      Open full page
    </Link>
  );
}

/** A still picture of a landmark, taken from the running city. */
export function Picture({ city, id, wide }: { city: City | null; id: string; wide?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (city) box.current?.replaceChildren(wide ? city.shot(id, 1400, 520) : city.shot(id, 360, 230));
  }, [city, id, wide]);
  return <span className="picture" ref={box} aria-hidden="true" />;
}

export const Facts = ({ rows }: { rows: [string, string][] }) => (
  <dl className="facts">
    {rows.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

export const Points = ({ points }: { points: string[] }) => (
  <ul className="points">
    {points.map((point) => (
      <li key={point}>{point}</li>
    ))}
  </ul>
);
