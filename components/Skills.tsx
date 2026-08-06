import { skillCategories } from "@/data/portfolio";
import Reveal from "./Reveal";

export default function Skills() {
  return (
    <section id="skills" className="border-b border-line bg-ink text-paper">
      <div className="section">
        <Reveal>
          <p className="eyebrow-invert mb-4">Skills</p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-paper sm:text-4xl mb-10">
            What I work with
          </h2>
        </Reveal>
        <div className="grid gap-8 sm:grid-cols-2">
          {skillCategories.map((cat, ci) => (
            <Reveal key={cat.category} delay={ci * 120} direction={ci % 2 === 0 ? "left" : "right"}>
              <div className="card-invert p-6">
                <h3 className="font-mono text-xs uppercase tracking-wide text-paper/50">
                  {cat.category}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {cat.items.map((item, i) => (
                    <span
                      key={item}
                      className="tag-invert transition-colors duration-300 hover:border-flutter/60 hover:text-flutter"
                      style={{ transitionDelay: `${i * 30}ms` }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
