import { site } from "@/data/portfolio";
import ScrollProgress from "./ScrollProgress";

const links = [
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#experience", label: "Experience" },
  { href: "#education", label: "Education" },
  { href: "#contact", label: "Contact" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-content items-center justify-between px-6 py-4 sm:px-8">
        <a href="#top" className="font-display text-lg font-semibold tracking-tight text-ink">
          {site.name}
          <span className="text-flutter">.</span>
        </a>
        <nav className="hidden gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative font-mono text-xs uppercase tracking-wide text-muted transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[1.5px] after:w-0 after:bg-flutter after:transition-[width] after:duration-300 hover:text-ink hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="btn-primary hidden sm:inline-flex">
          Contact me
        </a>
        <details className="md:hidden">
          <summary className="cursor-pointer list-none font-mono text-xs uppercase tracking-wide text-ink">
            Menu
          </summary>
          <div className="absolute inset-x-0 top-full flex flex-col gap-4 border-b border-line bg-paper px-6 py-6">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="font-mono text-sm uppercase tracking-wide text-ink"
              >
                {link.label}
              </a>
            ))}
          </div>
        </details>
      </div>
      <ScrollProgress />
    </header>
  );
}
