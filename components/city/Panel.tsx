import Link from "next/link";
import { education, site, skillCategories } from "@/data/portfolio";
import { placeById, PLACES, type Place, type Spot, type Target } from "@/lib/city";
import Icon from "./icons";
import { Facts, Go, OpenPage, Picture, Points, type City } from "./parts";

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
      {!place && <Cards city={city} />}
      <div id="body" key={`body-${here?.id}`}>
        {!place ? (
          <Home />
        ) : spot ? (
          <SpotDetails place={place} spot={spot} />
        ) : (
          <PlaceDetails city={city} place={place} />
        )}
        {place?.id === "skills" && <Skills place={place} spot={spot} />}
      </div>
    </section>
  );
}

const Cards = ({ city }: { city: City | null }) => (
  <div id="rail">
    {PLACES.map((place) => (
      <Go key={place.id} to={place} prefetch={false} className="place-card" {...pointAt(city, place)}>
        <Picture city={city} id={place.id} />
        <b>{place.name}</b>
        <small>{place.title}</small>
      </Go>
    ))}
  </div>
);

/** Lights up a landmark or a light on the map while the pointer is on its link. */
const pointAt = (city: City | null, target: Target) => ({
  onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && city?.hover(target.id),
  onPointerLeave: () => city?.hover(null),
});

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

function PlaceDetails({ city, place }: { city: City | null; place: Place }) {
  return (
    <>
      <div className="intro">
        <h1>{place.title}</h1>
        <p className="lead">{place.text}</p>
      </div>
      {place.page && (
        <div className="row">
          <OpenPage target={place} />
        </div>
      )}
      {place.id === "contact" && (
        <ul className="entries">
          {place.spots.map((spot) => (
            <li key={spot.id}>
              <a href={spot.link} {...external(spot.link!)} {...pointAt(city, spot)}>
                <b>{spot.name}</b>
                <span>{spot.sub}</span>
                <Icon name="out" />
              </a>
            </li>
          ))}
        </ul>
      )}
      {place.id === "projects" &&
        ["Unity", "Flutter"].map((kind) => (
          <div className="group" key={kind}>
            <h2>{kind === "Unity" ? "Unity games" : "Flutter apps"}</h2>
            <Entries city={city} spots={place.spots.filter((s) => s.sub === kind)} />
          </div>
        ))}
      {["about", "experience", "education", "achievements"].includes(place.id) && (
        <Entries city={city} spots={place.spots} label />
      )}
    </>
  );
}

/** Everything on a landmark as a list. Each row opens its light. */
const Entries = ({ city, spots, label }: { city: City | null; spots: Spot[]; label?: boolean }) => (
  <ul className="entries">
    {spots.map((spot) => (
      <li key={spot.id}>
        <Go to={spot} prefetch={false} {...pointAt(city, spot)}>
          {label && <small>{spot.sub}</small>}
          <b>{spot.name}</b>
          <span>{spot.text}</span>
          <Icon name="next" />
        </Go>
      </li>
    ))}
  </ul>
);

function SpotDetails({ place, spot }: { place: Place; spot: Spot }) {
  const { project, job } = spot;
  const school = place.id === "education" && education.find((e) => e.shortName === spot.name);
  const at = place.spots.indexOf(spot);
  const around = (step: number) => place.spots[(at + step + place.spots.length) % place.spots.length];
  return (
    <>
      <div className="intro">
        <small>{spot.sub}</small>
        <h1>{spot.name}</h1>
        {!school && spot.text !== spot.sub && <p className="lead">{job ? job.summary : spot.text}</p>}
      </div>
      {(spot.page || spot.link) && (
        <div className="row">
          {spot.page && <OpenPage target={spot} />}
          {spot.link && (
            <a className="btn" href={spot.link} {...external(spot.link)}>
              {{ email: "Send an email", phone: "Call" }[spot.id] ?? `Open ${spot.name}`}
            </a>
          )}
        </div>
      )}
      {project && (
        <Facts
          rows={[
            ["Type", project.category === "Unity" ? "Game" : "App"],
            ["Built with", project.techStack.join(", ")],
          ]}
        />
      )}
      {job && (
        <>
          <Facts
            rows={[
              ["Role", job.role],
              ["Company", job.organization],
            ]}
          />
          <div className="group">
            <h2>What I did</h2>
            <Points points={job.points} />
          </div>
        </>
      )}
      {school && (
        <Facts
          rows={[
            ["Degree", school.degree],
            ["College", school.institute],
          ]}
        />
      )}
      {place.id !== "skills" && (
        <nav className="pager push" aria-label={`More in ${place.name}`}>
          <Go to={around(-1)} prefetch={false} aria-label={`Previous: ${around(-1).name}`}>
            <Icon name="back" />
          </Go>
          <span>
            {at + 1} of {place.spots.length}
          </span>
          <Go to={around(1)} prefetch={false} aria-label={`Next: ${around(1).name}`}>
            <Icon name="next" />
          </Go>
        </nav>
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
