import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Trésor Spirituel — Le savoir spirituel à la portée de tous",
    short_name: "Trésor Spirituel",
    description:
      "Bibliothèque numérique des prêches, enseignements spirituels, histoire de la communauté Ahmadiyya, MKA BF et Ansarullah BF.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#fbfcff",
    theme_color: "#040f52",
    lang: "fr",
    categories: ["education", "books", "lifestyle"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
