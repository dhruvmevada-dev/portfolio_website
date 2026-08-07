import { testimonials } from "@/data/portfolio";
import Reveal from "./Reveal";
import Prompt from "./Prompt";
import PatternBg from "./PatternBg";

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-ink text-paper">
      <PatternBg opacity={0.05} />
      <div className="section relative">
        <Reveal>
          <Prompt label="Testimonials" invert className="mb-4" />
          <h2 className="h2-invert mb-10">What people say</h2>
        </Reveal>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={(i % 3) * 100}>
              <figure className="card-invert h-full p-6 transition-colors duration-300 hover:border-flutter/40">
                <blockquote className="text-sm leading-relaxed text-paper/90">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 border-t border-white/10 pt-4 font-mono text-[11px] uppercase tracking-wide text-paper/45">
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
