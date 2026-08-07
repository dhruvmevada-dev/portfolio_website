import { experience } from "@/data/portfolio";
import Reveal from "./Reveal";
import Prompt from "./Prompt";

export default function Experience() {
  return (
    <section id="experience" className="border-b border-line">
      <div className="section">
        <Reveal>
          <Prompt label="Experience" className="mb-4" />
          <h2 className="h2 mb-10">Where I&apos;ve worked</h2>
        </Reveal>
        <div className="space-y-10">
          {experience.map((job, i) => (
            <Reveal
              key={job.organization}
              direction={i % 2 === 0 ? "left" : "right"}
              className="grid gap-4 border-t border-line pt-8 md:grid-cols-[1fr_2fr]"
            >
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">{job.role}</h3>
                <p className="mt-1 text-sm text-muted">{job.organization}</p>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-wide text-flutter">
                  {job.duration}
                </p>
              </div>
              <ul className="space-y-3">
                {job.points.map((point, pi) => (
                  <Reveal key={point} as="li" delay={pi * 60} className="flex gap-3 text-sm leading-relaxed text-muted">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-flutter" />
                    {point}
                  </Reveal>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
