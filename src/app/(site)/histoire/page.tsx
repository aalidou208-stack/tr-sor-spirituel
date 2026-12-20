import type { Metadata } from "next";
import { SectionPage } from "@/components/site/SectionPage";
import { SECTIONS } from "@/lib/sections";

export const dynamic = "force-dynamic";

const config = SECTIONS.histoire;

export const metadata: Metadata = {
  title: "Histoire — Islam, communauté Ahmadiyya, Califes et Burkina Faso",
  description:
    "Rubrique histoire : histoire de l'Islam, de la communauté Ahmadiyya, du Messie Promis (a.s.), des Califes, de l'Ahmadiyya au Burkina Faso, personnalités historiques, documents et archives.",
};

export default async function HistoirePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  return <SectionPage config={config} searchParams={searchParams} />;
}
