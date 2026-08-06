import { skillCategories } from "@/data/portfolio";

export default function Skills() {
  return (
    <section id="skills" className="border-b border-line bg-panel/40">
      <div className="section">
        <p className="eyebrow mb-4">Skills</p>
        <h2 className="h2 mb-10">What I work with</h2>
        <div className="grid gap-8 sm:grid-cols-2">
          {skillCategories.map((cat) => (
            <div key={cat.category} className="card p-6">
              <h3 className="font-mono text-xs uppercase tracking-wide text-muted">{cat.category}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {cat.items.map((item) => (
                  <span key={item} className="tag">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
