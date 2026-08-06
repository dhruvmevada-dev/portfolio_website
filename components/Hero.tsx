import { site, socials } from "@/data/portfolio";
import Reveal from "./Reveal";

const stack = [
  "flutter build ios --release",
  "flutter build apk --release",
  "unity -batchmode -buildTarget Android",
  "git push origin main",
];

export default function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-line bg-blueprint bg-grid animate-grid-pan"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-paper via-paper/95 to-paper" />
      <div className="section relative grid gap-12 md:grid-cols-[1.3fr_1fr] md:items-center">
        <Reveal direction="left">
          <p className="eyebrow mb-6">{site.location} · Available for work</p>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-6xl">
            {site.greeting}, I&apos;m {site.name.split(" ")[0]}.
            <br />
            <span className="text-flutter">Flutter</span> apps &amp;{" "}
            <span className="text-ink underline decoration-flutter/40 decoration-4 underline-offset-4">
              Unity
            </span>{" "}
            games,
            <br />
            shipped end to end.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {site.tagline}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#projects" className="btn-primary">
              View projects →
            </a>
            <a href="#contact" className="btn-secondary">
              Contact me
            </a>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
            {socials.map((s) => (
              <a
                key={s.platform}
                href={s.url}
                target={s.platform === "github" || s.platform === "linkedin" ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="font-mono text-xs uppercase tracking-wide text-muted underline-offset-4 hover:text-flutter hover:underline"
              >
                {s.label}
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal direction="right" delay={150}>
          <div className="card brackets animate-float p-5 text-ink">
            <div className="flex items-center gap-1.5 border-b border-line pb-3">
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-flutter/70" />
              <span className="ml-3 font-mono text-[11px] uppercase tracking-wide text-muted">
                build.log
              </span>
            </div>
            <div className="mt-4 space-y-3 font-mono text-[13px] leading-relaxed">
              {stack.map((line, i) => (
                <p key={line} className="text-muted">
                  <span className="text-flutter">$</span> {line}
                  {i === stack.length - 1 && (
                    <span className="animate-blink ml-1 inline-block h-[1em] w-[7px] translate-y-[2px] bg-flutter align-middle" />
                  )}
                </p>
              ))}
            </div>
            <div className="mt-6 border-t border-line pt-4 font-mono text-[11px] uppercase tracking-wide text-muted">
              1.5+ yrs experience · 3,000+ downloads · 2 published studios
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
