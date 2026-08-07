import { achievements } from "@/data/portfolio";
import Reveal from "./Reveal";
import Prompt from "./Prompt";
import PatternBg from "./PatternBg";

export default function Achievements() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-ink text-paper">
      <PatternBg opacity={0.05} />
      <div className="section relative">
        <Reveal>
          <Prompt label="Achievements" invert className="mb-4" />
        </Reveal>
        <div className="grid gap-8 sm:grid-cols-3">
          {achievements.map((a, i) => (
            <Reveal key={a.title} delay={i * 120} direction="up">
              <div
                className={`h-full rounded-xl2 border p-6 transition-colors duration-300 ${
                  a.isSpotlight
                    ? "border-unity/50 bg-unity/10 hover:border-unity"
                    : "border-white/12 bg-white/[0.03] hover:border-flutter/50"
                }`}
              >
                {a.metric && (
                  <p className="font-display text-3xl font-semibold text-flutter">{a.metric}</p>
                )}
                <h3 className="mt-2 font-display text-base font-semibold text-paper">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-paper/60">{a.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
