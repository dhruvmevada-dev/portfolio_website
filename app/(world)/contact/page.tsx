import Sheet from "@/components/world/Sheet";
import { site, socials } from "@/data/portfolio";
import { pageMetadata } from "@/lib/metadata";
import { zoneById } from "@/lib/zones";

export const metadata = pageMetadata(
  "/contact/",
  "Contact",
  `Contact ${site.name}, ${site.role} in ${site.location}.`,
);

export default function ContactPage() {
  return (
    <Sheet
      zone="contact"
      colour={zoneById("contact")!.c}
      title="Let's build something"
      subtitle="Open to Flutter and Unity roles, freelance projects and collaborations"
    >
      <ul className="lead">
        {socials.map((s) => (
          <li key={s.platform}>
            <a
              href={s.url}
              {...(s.url.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
