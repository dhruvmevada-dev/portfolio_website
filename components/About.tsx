import { site } from "@/data/portfolio";
import Reveal from "./Reveal";
import Prompt from "./Prompt";

export default function About() {
  return (
    <section id="about" className="border-b border-line">
      <div className="section grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        <Reveal direction="left">
          <Prompt label="About" className="mb-4" />
          <h2 className="h2">{site.aboutHeading}</h2>
        </Reveal>
        <Reveal direction="right" delay={100}>
          <p className="text-base leading-relaxed text-muted sm:text-lg">{site.aboutDescription}</p>
          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-3">
            {[
              { dt: "Based in", dd: site.location },
              { dt: "Focus", dd: "Flutter · Unity" },
              { dt: "Experience", dd: "1.5+ years" },
            ].map((item, i) => (
              <Reveal key={item.dt} delay={150 + i * 80}>
                <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">{item.dt}</dt>
                <dd className="mt-1 font-display text-sm text-ink">{item.dd}</dd>
              </Reveal>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
