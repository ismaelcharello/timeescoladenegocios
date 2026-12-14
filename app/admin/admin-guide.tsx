"use client";

import { useEffect, useState } from "react";
import { adminGuideStorageKey, ADMIN_GUIDE_SEEN_VALUE, hasSeenAdminGuide, type AdminGuideContent } from "@/lib/admin-guide";
import { Icon } from "@/app/app/icons";

/** Guia dispensável "como fazer", lembrado por aparelho, para uma tela do admin (Fase C.2). */
export default function AdminGuide({ guide }: { guide: AdminGuideContent }) {
  const [visible, setVisible] = useState(false);
  const storageKey = adminGuideStorageKey(guide.id);

  useEffect(() => {
    const avaliar = () => {
      try {
        if (!hasSeenAdminGuide(window.localStorage.getItem(storageKey))) setVisible(true);
      } catch {
        // Sem armazenamento o guia aparece de novo a cada visita; é aceitável.
      }
    };
    avaliar();
  }, [storageKey]);

  function dispensar() {
    try {
      window.localStorage.setItem(storageKey, ADMIN_GUIDE_SEEN_VALUE);
    } catch {
      // Sem armazenamento, só não aparece de novo até recarregar; aceitável.
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside className="admin-guide" role="note" aria-label={guide.title}>
      <div className="admin-guide-copy">
        <strong>{guide.title}</strong>
        <ol>
          {guide.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
      <button type="button" className="admin-guide-dismiss" onClick={dispensar} aria-label="Dispensar guia">
        <Icon name="close" size={16} />
      </button>
    </aside>
  );
}
