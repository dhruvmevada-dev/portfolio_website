import { site, socials } from "@/data/portfolio";
import Reveal from "./Reveal";
import TypeText from "./TypeText";
import TerminalTyper from "./TerminalTyper";
import Prompt from "./Prompt";

const buildLines = [
  "flutter build ios --release",
  "flutter build apk --release",
  "unity -batchmode -buildTarget Android",
  "git push origin main",
];

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-ink text-paper">
      {/* Background video overlay — replace /public/videos/hero-bg.mp4 with your own footage later */}
      <video
        className="absolute inset-0 h-full w-full object-cover opacity-25"
        autoPlay
        loop
        muted
        playsInline
        poster="/images/hero-bg-poster.jpg"
        aria-hidden="true"
      >
        <source src="/videos/hero-bg.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-blueprint-dark bg-grid animate-grid-pan opacity-60" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/92 to-ink" />

      <div className="section relative grid gap-12 md:grid-cols-[1.3fr_1fr] md:items-center">
        <div>
          <Prompt label="Available for work" invert className="mb-6" />
          <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-paper sm:text-5xl md:text-6xl">
            <TypeText
              text={`${site.greeting}, I'm ${site.name}.`}
              trigger="mount"
              speed={44}
              startDelay={300}
              cursorClassName="bg-flutter"
            />
            <br />
            <span className="text-flutter">Flutter</span> apps &amp; Unity games,
            <br />
            shipped end to end.
          </h1>
          <Reveal delay={1500}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-paper/65 sm:text-lg">
              {site.tagline}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#projects" className="btn-primary">
                View projects →
              </a>
              <a href="#contact" className="btn-secondary-invert">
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
                  className="font-mono text-xs uppercase tracking-wide text-paper/55 underline-offset-4 hover:text-flutter hover:underline"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal direction="right" delay={650}>
          <div className="relative">
            {/* Foreground/background depth layering — swap avatar-placeholder.svg for a real photo later */}
            <img
              src="/images/avatar-placeholder.svg"
              alt="Portrait placeholder for Dhruv Mevada"
              className="pointer-events-none absolute -right-8 -top-14 -z-10 hidden w-56 opacity-70 md:block"
            />
            <div className="card-invert brackets animate-float p-5 shadow-glow">
              <div className="flex items-center gap-1.5 border-b border-white/10 pb-3">
                <span className="h-2.5 w-2.5 rounded-full bg-unity/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-paper/30" />
                <span className="h-2.5 w-2.5 rounded-full bg-flutter/70" />
                <span className="ml-3 font-mono text-[11px] uppercase tracking-wide text-paper/45">
                  build.log
                </span>
              </div>
              <div className="mt-4 min-h-[128px] space-y-2 font-mono text-[13px] leading-relaxed">
                <TerminalTyper
                  lines={buildLines}
                  startDelay={1800}
                  speed={26}
                  lineDelay={220}
                  lineClassName="text-paper/60"
                />
              </div>
              <div className="mt-6 border-t border-white/10 pt-4 font-mono text-[11px] uppercase tracking-wide text-paper/45">
                1.5+ yrs experience · 3,000+ downloads · 2 published studios
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
