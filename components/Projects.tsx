import { projects } from "@/data/portfolio";

export default function Projects() {
  return (
    <section id="projects" className="border-b border-line">
      <div className="section">
        <p className="eyebrow mb-4">Projects</p>
        <h2 className="h2 mb-10">Selected work</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <article key={project.title} className="card brackets flex h-full flex-col p-6 text-ink">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-semibold leading-snug">{project.title}</h3>
                <span
                  className={`tag shrink-0 ${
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
          ))}
        </div>
      </div>
    </section>
  );
}
