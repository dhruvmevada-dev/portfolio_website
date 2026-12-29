import { notFound } from "next/navigation";
import PhoneFrame from "@/components/world/PhoneFrame";
import ProjectArt from "@/components/world/ProjectArt";
import { projects } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return project ? pageMetadata(`/projects/${slug}/`, project.title, project.description) : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();

  const siblings = projects.filter((p) => p.category === project.category);
  const index = siblings.indexOf(project);

  return (
    <PhoneFrame
      category={project.category}
      position={`${index + 1} of ${siblings.length}`}
      previous={siblings[index - 1]?.slug}
      next={siblings[index + 1]?.slug}
    >
      {project.screenshots?.length ? (
        <div className="shots">
          {project.screenshots.map((src, i) => (
            <img
              key={src}
              src={src}
              alt={`${project.title}, screenshot ${i + 1}`}
              loading={i ? "lazy" : "eager"}
            />
          ))}
        </div>
      ) : (
        <ProjectArt category={project.category} index={index} />
      )}
      <h1>{project.title}</h1>
      {project.myRole && <p className="note">{project.myRole}</p>}
      <p>{project.description}</p>
      {project.highlights && project.highlights.length > 0 && (
        <ul className="points">
          {project.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      )}
      <div className="chips">
        {project.techStack.map((tech) => (
          <span key={tech}>{tech}</span>
        ))}
      </div>
      {(project.link || project.githubUrl) && (
        <p className="links">
          {project.link && (
            <a href={project.link} target="_blank" rel="noopener noreferrer">
              Open project
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          )}
        </p>
      )}
    </PhoneFrame>
  );
}
