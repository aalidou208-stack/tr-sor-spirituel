import type { Metadata } from "next";
import { SectionPage } from "@/components/site/SectionPage";
import { SECTIONS } from "@/lib/sections";

export const dynamic = "force-dynamic";

const config = SECTIONS.mka;

export const metadata: Metadata = {
  title: "Majlis Khuddam-ul-Ahmadiyya Burkina Faso",
  description:
    "Espace de la Majlis Khuddam-ul-Ahmadiyya du Burkina Faso : présentation, historique, organisation, activités nationales, régionales et locales, Ijtima, Waqar-e-Amal et galerie.",
};

export default async function MkaPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  return <SectionPage config={config} searchParams={searchParams} />;
}
