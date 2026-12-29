import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/data/portfolio";

const title = `${site.name} — ${site.role}`;
const description = site.tagline;

export const metadata: Metadata = {
  metadataBase: new URL(site.siteUrl),
  title: {
    default: title,
    template: `%s — ${site.name}`,
  },
  description,
  keywords: [
    "Dhruv Mevada",
    "Flutter Developer",
    "Unity Developer",
    "Flutter Developer Ahmedabad",
    "Unity Game Developer India",
    "Mobile App Developer",
    "Cross-platform App Developer",
    "Flutter Dart Developer Portfolio",
  ],
  authors: [{ name: site.name, url: site.siteUrl }],
  creator: site.name,
  applicationName: `${site.name} Portfolio`,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: site.siteUrl,
    siteName: `${site.name} Portfolio`,
    title,
    description,
    locale: "en_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    email: site.email,
    telephone: site.phone,
    url: site.siteUrl,
    sameAs: [site.github, site.linkedin],
    address: {
      "@type": "PostalAddress",
      addressLocality: site.location,
    },
    description: site.tagline,
  };

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <script
          type="application/ld+json"
                  dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
