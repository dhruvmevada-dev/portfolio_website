import SkillRange from "@/components/world/SkillRange";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "/skill-range/",
  "Skill range",
  "Skills flash up and vanish. Lock on, charge the blaster and collect them all.",
);

export default function SkillRangePage() {
  return <SkillRange />;
}
