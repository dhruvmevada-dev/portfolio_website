import { site, socials } from "@/data/portfolio";
import Reveal from "./Reveal";
import Prompt from "./Prompt";
import PatternBg from "./PatternBg";

export default function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden bg-ink text-paper">
      <PatternBg opacity={0.05} />
      <div className="absolute inset-0 bg-blueprint-dark bg-grid animate-grid-pan opacity-50" />
      <div className="section relative text-center">
        <Reveal>
          <Prompt label="Contact" invert className="mb-4 justify-center" />
          <h2 className="h2-invert">Let&apos;s build something.</h2>
          <p className="mx-auto mt-4 max-w-md text-base text-paper/60">
            Open to Flutter and Unity roles, freelance projects, and collaborations.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href={`mailto:${site.email}`} className="btn-primary">
              {site.email}
            </a>
            <a href="tel:+919722562950" className="btn-secondary-invert">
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
