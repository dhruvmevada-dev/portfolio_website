import { experience } from "@/data/portfolio";

export default function Experience() {
  return (
    <section id="experience" className="border-b border-line">
      <div className="section">
        <p className="eyebrow mb-4">Experience</p>
        <h2 className="h2 mb-10">Where I&apos;ve worked</h2>
        <div className="space-y-10">
          {experience.map((job) => (
            <div key={job.organization} className="grid gap-4 border-t border-line pt-8 md:grid-cols-[1fr_2fr]">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">{job.role}</h3>
                <p className="mt-1 text-sm text-muted">{job.organization}</p>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-wide text-muted">
                  {job.duration}
                </p>
              </div>
              <ul className="space-y-3">
                {job.points.map((point) => (
                  <li key={point} className="flex gap-3 text-sm leading-relaxed text-muted">
                    <span className="mt-2 h-1 w-1 shrink-0 bg-flutter" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
