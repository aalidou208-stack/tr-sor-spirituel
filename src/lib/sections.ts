/** Configuration des sections autonomes du site (bannières indépendantes). */

export type SectionKey = "histoire" | "mka" | "ansar" | "actualites";

export type SectionConfig = {
  key: SectionKey;
  path: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  fallbackSlides: string[];
  gallery: boolean;
  categories: string[];
};

export const SECTIONS: Record<SectionKey, SectionConfig> = {
  histoire: {
    key: "histoire",
    path: "/histoire",
    label: "Histoire",
    eyebrow: "Rubrique histoire",
    title: "Histoire de l'Islam et de la communauté Ahmadiyya",
    description:
      "Repères, biographies, documents et archives : de l'histoire de l'Islam à l'Ahmadiyya au Burkina Faso.",
    fallbackSlides: ["/images/banner-history.jpg", "/images/article-history.jpg"],
    gallery: true,
    categories: [
      "Histoire de l'Islam",
      "Histoire de la communauté Ahmadiyya",
      "Vie du Messie Promis (a.s.)",
      "Histoire des Califes",
      "Histoire de l'Ahmadiyya au Burkina Faso",
      "Personnalités historiques",
      "Documents et archives",
    ],
  },
  mka: {
    key: "mka",
    path: "/mka",
    label: "MKA BF",
    eyebrow: "Majlis Khuddam-ul-Ahmadiyya Burkina Faso",
    title: "Majlis Khuddam-ul-Ahmadiyya Burkina Faso",
    description:
      "Présentation, historique, organisation, activités nationales, régionales et locales, Ijtima, Waqar-e-Amal, conférences et galerie photographique.",
    fallbackSlides: ["/images/banner-mka.jpg"],
    gallery: true,
    categories: [
      "Présentation",
      "Historique",
      "Organisation et responsables",
      "Activités nationales",
      "Activités régionales",
      "Activités locales",
      "Ijtima",
      "Waqar-e-Amal",
      "Conférences et rassemblements",
      "Actualités et communiqués",
      "Galerie photographique",
    ],
  },
  ansar: {
    key: "ansar",
    path: "/ansarullah",
    label: "Ansarullah BF",
    eyebrow: "Majlis Ansarullah Burkina Faso",
    title: "Majlis Ansarullah Burkina Faso",
    description:
      "Présentation, historique, organisation et responsables, activités nationales et régionales, réunions, Ijtima, activités spirituelles et galerie.",
    fallbackSlides: ["/images/banner-ansar.jpg"],
    gallery: true,
    categories: [
      "Présentation",
      "Historique",
      "Organisation et responsables",
      "Activités nationales",
      "Activités régionales",
      "Réunions et rassemblements",
      "Ijtima",
      "Activités spirituelles",
      "Actualités et communiqués",
      "Galerie photographique",
    ],
  },
  actualites: {
    key: "actualites",
    path: "/actualites",
    label: "Actualités",
    eyebrow: "Actualités du site",
    title: "Actualités, annonces et communiqués",
    description:
      "Les publications récentes de toutes les rubriques : prêches, histoire, MKA BF et Ansarullah BF.",
    fallbackSlides: ["/images/hero-home-1.jpg"],
    gallery: false,
    categories: ["Annonce", "Événement", "Communiqué", "Publication"],
  },
};

export function sectionPath(section: string): string {
  return section === "histoire"
    ? "/histoire"
    : section === "mka"
      ? "/mka"
      : section === "ansar"
        ? "/ansarullah"
        : "/actualites";
}

export function sectionLabel(section: string): string {
  return section === "histoire"
    ? "Histoire"
    : section === "mka"
      ? "MKA BF"
      : section === "ansar"
        ? "Ansarullah BF"
        : "Actualités";
}
