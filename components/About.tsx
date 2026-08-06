import { site } from "@/data/portfolio";

export default function About() {
  return (
    <section id="about" className="border-b border-line">
      <div className="section grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        <div>
          <p className="eyebrow mb-4">About</p>
          <h2 className="h2">{site.aboutHeading}</h2>
        </div>
        <div>
          <p className="text-base leading-relaxed text-muted sm:text-lg">{site.aboutDescription}</p>
          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6 sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Based in</dt>
              <dd className="mt-1 font-display text-sm text-ink">{site.location}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Focus</dt>
              <dd className="mt-1 font-display text-sm text-ink">Flutter · Unity</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] uppercase tracking-wide text-muted">Experience</dt>
              <dd className="mt-1 font-display text-sm text-ink">1.5+ years</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
