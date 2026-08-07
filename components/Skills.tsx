import { skillCategories } from "@/data/portfolio";
import Reveal from "./Reveal";
import Prompt from "./Prompt";
import PatternBg from "./PatternBg";

export default function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden border-b border-line bg-ink text-paper">
      <PatternBg opacity={0.05} />
      <div className="section relative">
        <Reveal>
          <Prompt label="Skills" invert className="mb-4" />
          <h2 className="h2-invert mb-10">What I work with</h2>
        </Reveal>
        <div className="grid gap-8 sm:grid-cols-2">
          {skillCategories.map((cat, ci) => (
            <Reveal key={cat.category} delay={ci * 120} direction={ci % 2 === 0 ? "left" : "right"}>
              <div className="card-invert p-6">
                <h3 className="font-mono text-xs uppercase tracking-wide text-paper/45">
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
