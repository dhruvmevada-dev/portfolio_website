import { testimonials } from "@/data/portfolio";

export default function Testimonials() {
  return (
    <section className="border-b border-line bg-panel/40">
      <div className="section">
        <p className="eyebrow mb-4">Testimonials</p>
        <h2 className="h2 mb-10">What people say</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="card p-6">
              <blockquote className="text-sm leading-relaxed text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-4 border-t border-line pt-4 font-mono text-[11px] uppercase tracking-wide text-muted">
                {t.name} · {t.role}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
