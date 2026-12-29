import type { ZoneId } from "@/lib/zones";

const PATHS: Record<ZoneId, React.ReactNode> = {
  about: (
    <>
      <circle cx="12" cy="7.5" r="4.5" />
      <path d="M3.5 21c0-5 4-7.5 8.5-7.5s8.5 2.5 8.5 7.5z" />
    </>
  ),
  skills: (
    <>
      <path d="M12 2l7 8-7 12L5 10z" />
      <path d="M5 10h14M12 2v20" fill="none" />
    </>
  ),
  experience: (
    <>
      <path d="M4 21V8l8-5v18zM12 21V9h8v12z" />
      <path d="M7 11h2M7 15h2M15 13h2M15 17h2" fill="none" />
    </>
  ),
  projects: <path d="M3 21V5h4v3h3V5h4v3h3V5h4v16h-6v-5a3 3 0 0 0-6 0v5z" />,
  education: (
    <>
      <path d="M1.5 9L12 4l10.5 5L12 14z" />
      <path d="M6 12v5c3 3 9 3 12 0v-5" />
    </>
  ),
  achievements: (
    <>
      <path d="M7 3h10v6a5 5 0 0 1-10 0zM10 14h4v4h3v3H7v-3h3z" />
      <path d="M7 5H3c0 4 1.5 5.5 4.5 6M17 5h4c0 4-1.5 5.5-4.5 6" fill="none" />
    </>
  ),
  contact: (
    <>
      <path d="M12 2c4 3 5 7 5 11l3 4-4 .5L14.5 20h-5L8 17.5 4 17l3-4c0-4 1-8 5-11z" />
      <circle cx="12" cy="9.5" r="2" fill="#fff" />
    </>
  ),
};

export function ZoneIcon({ id }: { id: ZoneId }) {
  return (
    <svg viewBox="0 0 24 24" className="icon" aria-hidden="true">
      {PATHS[id]}
    </svg>
  );
}

export function LockIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="lock"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      role="img"
      aria-label={open ? "Unlocked" : "Locked"}
    >
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d={open ? "M8 11V7a4 4 0 0 1 7.5-2" : "M8 11V7a4 4 0 0 1 8 0v4"} />
    </svg>
  );
}
