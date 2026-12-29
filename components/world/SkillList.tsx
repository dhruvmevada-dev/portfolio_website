"use client";

import { useGame } from "@/lib/store";
import { ZONES } from "@/lib/zones";

const SKILLS = ZONES.find((z) => z.id === "skills")!.items;

/** Skills, with the ones picked up on this run highlighted. */
export function SkillList({ skills }: { skills: string[] }) {
  const got = useGame((s) => s.got);
  return (
    <ul className="chips">
      {skills.map((skill, i) => (
        <li key={skill} className={got.includes(`skills${i}`) ? "got" : undefined}>
          {skill}
        </li>
      ))}
    </ul>
  );
}

export function SkillCount() {
  const got = useGame((s) => s.got);
  const running = useGame((s) => s.mode === "run");
  if (!running) return "What I work with";
  return `${SKILLS.filter((s) => got.includes(s.id)).length} of ${SKILLS.length} collected on this run`;
}
