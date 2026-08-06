import { testimonials } from "@/data/portfolio";
import Reveal from "./Reveal";

export default function Testimonials() {
  return (
    <section className="border-b border-line bg-ink text-paper">
      <div className="section">
        <Reveal>
          <p className="eyebrow-invert mb-4">Testimonials</p>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-paper sm:text-4xl mb-10">
            What people say
          </h2>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={(i % 3) * 100}>
              <figure className="card-invert h-full p-6 transition-colors duration-300 hover:border-flutter/50">
                <blockquote className="text-sm leading-relaxed text-paper/90">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 border-t border-white/15 pt-4 font-mono text-[11px] uppercase tracking-wide text-paper/50">
                  {t.name} · {t.role}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
