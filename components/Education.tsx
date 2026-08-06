import { education } from "@/data/portfolio";

export default function Education() {
  return (
    <section id="education" className="border-b border-line">
      <div className="section">
        <p className="eyebrow mb-4">Education</p>
        <h2 className="h2 mb-10">Academic background</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {education.map((e) => (
            <div key={e.institute} className="card p-6">
              <p className="font-mono text-[11px] uppercase tracking-wide text-muted">{e.duration}</p>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">{e.institute}</h3>
              <p className="mt-1 text-sm text-muted">{e.degree}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
