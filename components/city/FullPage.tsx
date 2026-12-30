import Link from "next/link";
import { useEffect, useRef } from "react";
import { achievements, projects, site, testimonials } from "@/data/portfolio";
import { isSpot, placeById, type Spot, type Target } from "@/lib/city";
import Icon from "./icons";
import { Go, Picture, type City } from "./parts";

type Props = { city: City | null; target: Target | null; open: boolean };

/** Slides over the map. It keeps its last content while it slides away. */
export default function FullPage({ city, target, open }: Props) {
  const page = useRef<HTMLElement>(null);
  const back = useRef<HTMLAnchorElement>(null);
  const wasOpen = useRef(open);

  useEffect(() => {
    if (open) page.current?.scrollTo(0, 0);
  }, [open, target]);
  useEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    const button = open ? back.current : document.getElementById("openpage");
    button?.focus({ preventScroll: true });
  }, [open]);

  return (
    <section id="full" ref={page} aria-label="Full page" inert={!open}>
      {target && (
        <>
          <div className="bar">
            <Go className="btn alt" ref={back} to={target}>
              <Icon name="back" />
              Back to the map
            </Go>
          </div>
          <div className="hero">
            <Picture city={city} id={target.id} wide />
          </div>
          <article>
            {isSpot(target) ? target.job ? <Job spot={target} /> : <Project spot={target} /> : <About />}
          </article>
        </>
      )}
    </section>
  );
}

const Facts = ({ rows }: { rows: [string, string][] }) => (
  <dl>
    {rows.map(([label, value]) => (
      <div key={label}>
        <dt>{label}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
);

const Points = ({ points }: { points: string[] }) => (
  <ul className="points">
    {points.map((point) => (
      <li key={point}>{point}</li>
    ))}
  </ul>
);

const About = () => (
  <>
    <div className="main">
      <div>
        <h1>{site.aboutHeading}</h1>
        <p className="lead">{site.aboutDescription}</p>
      </div>
      <div className="group">
        <h2>What people say</h2>
        <div className="quotes">
          {testimonials.map((t) => (
            <figure key={t.name}>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                {t.name}, {t.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
    <aside>
      <Facts
        rows={[
          ["Based in", site.location],
          ["Experience", "1.5+ years"],
          ["Projects", String(projects.length)],
          ["Downloads", achievements.find((a) => a.metric)?.metric ?? ""],
        ]}
      />
    </aside>
  </>
);

const Job = ({ spot }: { spot: Spot }) => (
  <>
    <div className="main">
      <div>
        <h1>{spot.name}</h1>
        <p className="lead">{spot.text}</p>
      </div>
      <Points points={spot.job!.points} />
    </div>
    <aside>
      <Facts
        rows={[
          ["Company", spot.job!.organization],
          ["Role", spot.job!.role],
          ["Years", spot.sub],
        ]}
      />
    </aside>
  </>
);

function Project({ spot }: { spot: Spot }) {
  const project = spot.project!;
  const all = placeById("projects")!.spots;
  const next = all[(all.indexOf(spot) + 1) % all.length];
  const facts: [string, string][] = [
    ["Built with", project.techStack.join(", ")],
    ["Type", project.category === "Unity" ? "Game" : "App"],
  ];
  if (project.myRole) facts.unshift(["My role", project.myRole]);
  return (
    <>
      <div className="main">
        <div>
          <h1>{project.title}</h1>
          <p className="lead">{project.description}</p>
        </div>
        {!!project.highlights?.length && <Points points={project.highlights} />}
        {!!project.screenshots?.length && (
          <div className="shots">
            {project.screenshots.map((src, i) => (
              <img key={src} src={src} alt={`${project.title}, screenshot ${i + 1}`} loading="lazy" />
            ))}
          </div>
        )}
      </div>
      <aside>
        <Facts rows={facts} />
        {project.link && (
          <a className="btn" href={project.link} target="_blank" rel="noopener noreferrer">
            Open project
          </a>
        )}
        {project.githubUrl && (
          <a className="btn alt" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
            See the code
          </a>
        )}
        <Link className="btn alt" href={next.page!} scroll={false}>
          Next: {next.name}
        </Link>
      </aside>
    </>
  );
}
