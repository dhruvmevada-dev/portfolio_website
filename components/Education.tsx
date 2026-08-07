import { education } from "@/data/portfolio";
import Reveal from "./Reveal";
import Prompt from "./Prompt";

export default function Education() {
  return (
    <section id="education" className="border-b border-line">
      <div className="section">
        <Reveal>
          <Prompt label="Education" className="mb-4" />
          <h2 className="h2 mb-10">Academic background</h2>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2">
          {education.map((e, i) => (
            <Reveal key={e.institute} delay={i * 120} direction={i % 2 === 0 ? "left" : "right"}>
              <div className="card p-6 transition-colors duration-300 hover:border-flutter/50">
                <p className="font-mono text-[11px] uppercase tracking-wide text-flutter">{e.duration}</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-ink">{e.institute}</h3>
                <p className="mt-1 text-sm text-muted">{e.degree}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
