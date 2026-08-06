import { projects } from "@/data/portfolio";
import Reveal from "./Reveal";

export default function Projects() {
  return (
    <section id="projects" className="border-b border-line">
      <div className="section">
        <Reveal>
          <p className="eyebrow mb-4">Projects</p>
          <h2 className="h2 mb-10">Selected work</h2>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <Reveal
              key={project.title}
              delay={(i % 3) * 100}
              className={i % 3 === 1 ? "lg:translate-y-6" : ""}
            >
              <article className="card brackets group flex h-full flex-col p-6 text-ink transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold leading-snug">{project.title}</h3>
                  <span
                    className={`tag shrink-0 transition-colors ${
                      project.category === "Unity"
                        ? "border-unity/40 bg-unity-dim text-unity"
                        : "border-flutter/40 bg-flutter-dim text-flutter"
                    }`}
                  >
                    {project.category}
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{project.description}</p>
                <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
                  {project.techStack.map((t) => (
                    <span key={t} className="font-mono text-[11px] uppercase tracking-wide text-muted">
                      #{t}
                    </span>
                  ))}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
