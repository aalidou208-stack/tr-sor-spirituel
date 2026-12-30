import type { Metadata } from "next";
import { OfflineLibraryClient } from "@/components/site/OfflineLibraryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Écoute hors-ligne",
  description:
    "Retrouvez et écoutez vos prêches Trésor Spirituel enregistrés sur votre téléphone, même sans connexion Internet.",
};

export default function HorsLignePage() {
  return <OfflineLibraryClient />;
}
