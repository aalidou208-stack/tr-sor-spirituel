"use client";

import { Trash2 } from "lucide-react";

export function BoutonSupprimer({ titre }: { titre: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(`Supprimer définitivement « ${titre} » ?`)) e.preventDefault();
      }}
      className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-3 py-1.5 text-[0.7rem] text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
    >
      <Trash2 className="h-3 w-3" aria-hidden /> Supprimer
    </button>
  );
}
