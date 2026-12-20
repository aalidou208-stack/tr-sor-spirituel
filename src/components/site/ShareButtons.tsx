"use client";

import { useEffect, useState } from "react";
import { Link2, Share2 } from "lucide-react";

export function ShareButtons({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  const encoded = encodeURIComponent(url);
  const text = encodeURIComponent(title);

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* partage annulé */
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* presse-papiers indisponible */
    }
  };


  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="eyebrow mr-1 text-[0.6rem] text-ink-500">Partager</span>
      <a
        href={`https://wa.me/?text=${text}%20${encoded}`}
        target="_blank"
        rel="noopener noreferrer"
        className="eyebrow inline-flex items-center gap-2 rounded-full border border-sand-300 px-4 py-2 text-[0.6rem] text-forest-700 transition-colors hover:border-forest-700 hover:bg-forest-800 hover:text-gold-300"
      >
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encoded}`}
        target="_blank"
        rel="noopener noreferrer"
        className="eyebrow inline-flex items-center gap-2 rounded-full border border-sand-300 px-4 py-2 text-[0.6rem] text-forest-700 transition-colors hover:border-forest-700 hover:bg-forest-800 hover:text-gold-300"
      >
        Facebook
      </a>
      <button
        type="button"
        onClick={share}
        className="eyebrow inline-flex items-center gap-2 rounded-full border border-sand-300 px-4 py-2 text-[0.6rem] text-forest-700 transition-colors hover:border-forest-700 hover:bg-forest-800 hover:text-gold-300"
      >
        {copied ? <Link2 className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
        {copied ? "Lien copié" : "Copier le lien"}
      </button>
    </div>
  );
}
