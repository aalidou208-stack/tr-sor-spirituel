import type { Metadata } from "next";
import { SectionPage } from "@/components/site/SectionPage";
import { SECTIONS } from "@/lib/sections";

export const dynamic = "force-dynamic";

const config = SECTIONS.ansar;

export const metadata: Metadata = {
  title: "Majlis Ansarullah Burkina Faso",
  description:
    "Espace de la Majlis Ansarullah du Burkina Faso : présentation, historique, organisation et responsables, activités nationales et régionales, réunions, Ijtima et activités spirituelles.",
};

export default async function AnsarullahPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  return <SectionPage config={config} searchParams={searchParams} />;
}
