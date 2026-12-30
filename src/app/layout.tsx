import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PwaProvider } from "@/components/site/PwaProvider";
import "./globals.css";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://tr-sor-spirituel.vercel.app"
).replace(/\/$/, "");

export const viewport: Viewport = {
  themeColor: "#040f52",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "TRESORSPIRITUEL — Le savoir spirituel à la portée de tous",
    template: "%s · TRESORSPIRITUEL",
  },
  description:
    "Bibliothèque numérique des enseignements spirituels, de l'histoire de la communauté Ahmadiyya et des activités de la Majlis Khuddam-ul-Ahmadiyya et de la Majlis Ansarullah du Burkina Faso.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: SITE_URL,
    siteName: "TRESORSPIRITUEL",
    title: "TRESORSPIRITUEL — Le savoir spirituel à la portée de tous",
    description:
      "Prêches, histoire, activités de la MKA BF et de la Majlis Ansarullah Burkina Faso.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Trésor Spirituel — Le savoir spirituel à la portée de tous",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TRESORSPIRITUEL — Le savoir spirituel à la portée de tous",
    description:
      "Prêches, histoire, activités de la MKA BF et de la Majlis Ansarullah Burkina Faso.",
    images: ["/og-image.jpg"],
  },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "TRESORSPIRITUEL",
      url: SITE_URL,
      logo: `${SITE_URL}/icon-512.png`,
      description:
        "Bibliothèque numérique des enseignements spirituels, de l'histoire de la communauté Ahmadiyya et des activités de la Majlis Khuddam-ul-Ahmadiyya et de la Majlis Ansarullah du Burkina Faso.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ouagadougou",
        addressCountry: "BF",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "TRESORSPIRITUEL",
      inLanguage: "fr",
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/recherche?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,500&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <PwaProvider>{children}</PwaProvider>
      </body>
    </html>
  );
}
