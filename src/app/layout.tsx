import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "TRESORSPIRITUEL — Le savoir spirituel à la portée de tous",
    template: "%s · TRESORSPIRITUEL",
  },
  description:
    "Bibliothèque numérique des enseignements spirituels, de l'histoire de la communauté Ahmadiyya et des activités de la Majlis Khuddam-ul-Ahmadiyya et de la Majlis Ansarullah du Burkina Faso.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "TRESORSPIRITUEL",
    title: "TRESORSPIRITUEL — Le savoir spirituel à la portée de tous",
    description:
      "Prêches, histoire, activités de la MKA BF et de la Majlis Ansarullah Burkina Faso.",
  },
  robots: { index: true, follow: true },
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
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
