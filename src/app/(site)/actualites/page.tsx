import type { Metadata } from "next";
import { SectionPage } from "@/components/site/SectionPage";
import { SECTIONS } from "@/lib/sections";

export const dynamic = "force-dynamic";

const config = SECTIONS.actualites;

export const metadata: Metadata = {
  title: "Actualités, annonces et communiqués",
  description:
    "Les actualités, annonces, événements et communiqués des différentes rubriques du site TRESORSPIRITUEL.",
};

export default async function ActualitesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  return <SectionPage config={config} searchParams={searchParams} />;
}
