import type { ProjectCategory } from "@/data/portfolio";

/** Drawn picture, shown until a project has real screenshots in data/portfolio.ts. */
export default function ProjectArt({ category, index }: { category: ProjectCategory; index: number }) {
  if (category === "Unity")
    return (
      <svg className="art" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="300" height="190" fill="#ffb083" />
        <circle cx={70 + index * 70} cy="60" r="30" fill="#fff2d8" />
        <path d="M0 130q70-60 150-15t150-20v95H0z" fill="#d9582a" />
        <path d="M0 160q90-40 170-12t130-8v50H0z" fill="#7c2f14" />
        <rect x="120" y="108" width="62" height="26" rx="9" fill="#2f6fed" />
        <circle cx="135" cy="136" r="9" />
        <circle cx="168" cy="136" r="9" />
      </svg>
    );
  return (
    <svg className="art" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="300" height="190" fill="#a9ccff" />
      <circle cx={230 - index * 22} cy="40" r={60 + index * 6} fill="#8db3ff" />
      <rect x="85" y="30" width="130" height="190" rx="16" fill="#f6f7f4" />
      <rect x="100" y="48" width={50 + index * 7} height="12" rx="6" fill="#2f6fed" />
      <rect x="100" y="72" width="100" height="44" rx="10" fill="#ffc2a5" />
      <rect x="100" y="126" width="46" height="46" rx="10" fill="#dbe7ff" />
      <rect x="154" y="126" width="46" height="46" rx="10" fill="#dbe7ff" />
    </svg>
  );
}
