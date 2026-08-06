import { site, socials } from "@/data/portfolio";
import Reveal from "./Reveal";

export default function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden bg-ink text-paper">
      <div className="absolute inset-0 bg-blueprint bg-grid animate-grid-pan opacity-[0.06]" />
      <div className="section relative text-center">
        <Reveal>
          <p className="eyebrow-invert mb-4 justify-center">Contact</p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-paper sm:text-4xl">
            Let&apos;s build something.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base text-paper/60">
            Open to Flutter and Unity roles, freelance projects, and collaborations.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 bg-flutter px-5 py-3 font-mono text-sm text-white transition-colors hover:bg-flutter/85">
              {site.email}
            </a>
            <a href="tel:+919722562950" className="inline-flex items-center gap-2 border border-white/25 px-5 py-3 font-mono text-sm text-paper transition-colors hover:border-flutter hover:text-flutter">
              {site.phone}
            </a>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
            {socials
              .filter((s) => s.platform === "github" || s.platform === "linkedin")
              .map((s) => (
                <a
                  key={s.platform}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs uppercase tracking-wide text-paper/50 underline-offset-4 hover:text-flutter hover:underline"
                >
                  {s.label}
                </a>
              ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
