import Sheet from "@/components/world/Sheet";
import { SkillCount, SkillList } from "@/components/world/SkillList";
import { skillCategories } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";
import { zoneById } from "@/lib/zones";

const skills = skillCategories.flatMap((group) => group.items);

export const metadata = pageMetadata("/skills/", "Skills", `${skills.slice(0, 10).join(", ")}.`);

export default function SkillsPage() {
  return (
    <Sheet zone="skills" colour={zoneById("skills")!.c} title="Skills" subtitle={<SkillCount />}>
      <SkillList skills={skills} />
    </Sheet>
  );
}
