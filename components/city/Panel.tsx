import Link from "next/link";
import { useEffect, useRef } from "react";
import { site, skillCategories } from "@/data/portfolio";
import { isSpot, placeById, PLACES, type Place, type Spot } from "@/lib/city";
import { prefersCalm } from "@/lib/store";
import Icon from "./icons";
import { Go, OpenPage, Picture, type City } from "./parts";

type Props = { city: City | null; place?: Place; spot?: Spot; inert: boolean };

/** The left side: cards to pick from, then the details of where the visitor is. */
export default function Panel({ city, place, spot, inert }: Props) {
  const here = spot ?? place;
  return (
    <section id="panel" aria-label="Details" inert={inert}>
      <header>
        <Go to={null}>{site.name}</Go>
        {here && (
          <Go className="up" to={spot ? place! : null}>
            <Icon name="back" />
            {spot ? place!.name : "Whole map"}
          </Go>
        )}
      </header>
      {place?.id !== "skills" && <Cards key={`cards-${place?.id}`} city={city} place={place} spot={spot} />}
      <div id="body" key={`body-${here?.id}`}>
        {!place ? <Home /> : spot ? <SpotDetails spot={spot} /> : <PlaceDetails place={place} />}
        {place?.id === "skills" && <Skills place={place} spot={spot} />}
      </div>
    </section>
  );
}

function Cards({ city, place, spot }: Omit<Props, "inert">) {
  const rail = useRef<HTMLDivElement>(null);
  // Bring the picked card to the front.
  useEffect(() => {
    const card = rail.current?.querySelector<HTMLElement>(".on");
    if (card)
      rail.current!.scrollTo({ left: card.offsetLeft - 26, behavior: prefersCalm() ? "auto" : "smooth" });
  }, [spot]);
  return (
    <div id="rail" ref={rail} data-inside={place ? "" : undefined}>
      {(place?.spots ?? PLACES).map((target) => (
        <Go
          key={target.id}
          to={target}
          prefetch={false}
          className={`place-card ${target === spot ? "on" : ""}`}
          aria-current={target === spot || undefined}
          onPointerEnter={(e) => e.pointerType === "mouse" && city?.hover(target.id)}
          onPointerLeave={() => city?.hover(null)}
        >
          <Picture city={city} id={target.id} />
          <b>{target.name}</b>
          <small>{isSpot(target) ? target.sub : target.title}</small>
        </Go>
      ))}
    </div>
  );
}

const Home = () => (
  <>
    <p className="lead">
      Each landmark in this city holds one part of my work. Pick one and it opens around you.
    </p>
    <hr />
    <h1 className="push">Flutter and Unity developer in Ahmedabad</h1>
    <div className="row">
      <Go className="btn" to={placeById("projects")!}>
        See projects
      </Go>
      <Go className="btn alt" to={placeById("about")!}>
        About me
      </Go>
    </div>
  </>
);

function PlaceDetails({ place }: { place: Place }) {
  if (place.id === "skills")
    return (
      <>
        <h1>{place.title}</h1>
        <p className="lead">{place.text}</p>
      </>
    );
  return (
    <>
      <p className="lead">{place.text}</p>
      <hr />
      <h1 className="push">{place.title}</h1>
      {place.id === "contact" && (
        <div className="links">
          {place.spots.map((spot) => (
            <a key={spot.id} href={spot.link} {...external(spot.link!)}>
              <span>{spot.link!.startsWith("http") ? spot.name : spot.text}</span>
              <Icon name="out" />
            </a>
          ))}
        </div>
      )}
      {place.page && (
        <div className="row">
          <OpenPage target={place} />
        </div>
      )}
    </>
  );
}

function SpotDetails({ spot }: { spot: Spot }) {
  return (
    <>
      <h1>{spot.name}</h1>
      <p className="lead">{spot.text}</p>
      {spot.project && (
        <ul className="chips">
          {spot.project.techStack.map((tech) => (
            <li key={tech}>
              <span>{tech}</span>
            </li>
          ))}
        </ul>
      )}
      {spot.link && (
        <div className="row push">
          <a className="btn" href={spot.link} {...external(spot.link)}>
            {{ email: "Send an email", phone: "Call" }[spot.id] ?? `Open ${spot.name}`}
          </a>
        </div>
      )}
      {spot.page && (
        <div className="row push">
          <OpenPage target={spot} />
        </div>
      )}
    </>
  );
}

function Skills({ place, spot }: { place: Place; spot?: Spot }) {
  return (
    <>
      {skillCategories.map(({ category, items }) => (
        <div className="group" key={category}>
          <h2>{category}</h2>
          <ul className="chips">
            {place.spots
              .filter((s) => items.includes(s.name))
              .map((s) => (
                <li key={s.id}>
                  <Go to={s} prefetch={false} className={s === spot ? "on" : ""}>
                    {s.name}
                  </Go>
                </li>
              ))}
          </ul>
        </div>
      ))}
      <div className="row push">
        <Link className="btn alt" href="/skill-range/">
          Play the skill range
        </Link>
      </div>
    </>
  );
}

const external = (link: string) =>
  link.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
