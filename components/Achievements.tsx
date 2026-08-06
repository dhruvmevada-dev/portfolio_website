import { achievements } from "@/data/portfolio";

export default function Achievements() {
  return (
    <section className="border-b border-line bg-ink text-paper">
      <div className="section">
        <p className="eyebrow mb-4 text-line/70">
          <span className="text-flutter">// </span>Achievements
        </p>
        <div className="grid gap-8 sm:grid-cols-3">
          {achievements.map((a) => (
            <div
              key={a.title}
              className={`border p-6 ${
                a.isSpotlight ? "border-unity/60 bg-unity/10" : "border-white/15"
              }`}
            >
              {a.metric && (
                <p className="font-display text-3xl font-semibold text-unity">{a.metric}</p>
              )}
              <h3 className="mt-2 font-display text-base font-semibold">{a.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-paper/60">{a.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
