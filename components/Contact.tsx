import { site, socials } from "@/data/portfolio";

export default function Contact() {
  return (
    <section id="contact" className="bg-blueprint bg-grid">
      <div className="section text-center">
        <p className="eyebrow mb-4 justify-center">Contact</p>
        <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Let&apos;s build something.
        </h2>
        <p className="mx-auto mt-4 max-w-md text-base text-muted">
          Open to Flutter and Unity roles, freelance projects, and collaborations.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a href={`mailto:${site.email}`} className="btn-primary">
            {site.email}
          </a>
          <a href="tel:+919722562950" className="btn-secondary">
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
                className="font-mono text-xs uppercase tracking-wide text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                {s.label}
              </a>
            ))}
        </div>
      </div>
    </section>
  );
}
