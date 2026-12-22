import type { ReactNode } from "react";
import { QuestionAhmadi } from "@/components/site/QuestionAhmadi";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getSettings } from "@/lib/queries";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  return (
    <div className="site-panel mx-auto flex min-h-screen max-w-none flex-col pb-6">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-forest-800 focus:px-4 focus:py-2 focus:text-white"
      >
        Aller au contenu
      </a>
      <Header settings={settings} />
      <main id="contenu" className="flex-1">
        {children}<QuestionAhmadi />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
