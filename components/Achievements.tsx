import { achievements } from "@/data/portfolio";
import Reveal from "./Reveal";

export default function Achievements() {
  return (
    <section className="border-b border-line bg-ink text-paper">
      <div className="section">
        <Reveal>
          <p className="eyebrow-invert mb-4">Achievements</p>
        </Reveal>
        <div className="grid gap-8 sm:grid-cols-3">
          {achievements.map((a, i) => (
            <Reveal key={a.title} delay={i * 120} direction="up">
              <div
                className={`h-full border p-6 transition-colors duration-300 ${
                  a.isSpotlight
                    ? "border-unity/60 bg-unity/10 hover:border-unity"
                    : "border-white/15 hover:border-flutter/50"
                }`}
              >
                {a.metric && (
                  <p className="font-display text-3xl font-semibold text-flutter">{a.metric}</p>
                )}
                <h3 className="mt-2 font-display text-base font-semibold">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/60">{a.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
