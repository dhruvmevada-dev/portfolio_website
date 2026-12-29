"use client";

import Link from "next/link";
import type { Project, ProjectCategory } from "@/data/portfolio";
import { useGame } from "@/lib/store";
import { LockIcon } from "./icons";
import { CASTLE_COLOUR, vars } from "./theme";

/** One castle per project type. The first project opened asks for its code. */
export default function Castle({ type, projects }: { type: ProjectCategory; projects: Project[] }) {
  const { openCastles, requestCode, set } = useGame();
  const open = openCastles.includes(type);

  return (
    <section style={vars({ "--w": CASTLE_COLOUR[type] })}>
      <h2>{type} castle</h2>
      <div className="tiles">
        {projects.map((project) => (
          <Link
            key={project.slug}
            className="tile"
            href={`/projects/${project.slug}/`}
            onClick={(e) => {
              // Opening in a new tab, or a shared link, goes straight to the project.
              if (open || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              requestCode(project);
              set({ overlay: "otp" });
            }}
          >
            {project.title}
            <LockIcon open={open} />
          </Link>
        ))}
      </div>
    </section>
  );
}
