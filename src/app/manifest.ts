import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Trésor Spirituel — Le savoir spirituel à la portée de tous",
    short_name: "Trésor Spirituel",
    description:
      "Bibliothèque numérique des prêches, enseignements spirituels, histoire de la communauté Ahmadiyya, MKA BF et Ansarullah BF.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfcff",
    theme_color: "#040f52",
    lang: "fr",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
