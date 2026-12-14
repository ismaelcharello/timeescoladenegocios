"use client";

import { useEffect } from "react";
import "../error-state.css";

/**
 * Mesmo motivo do boundary de app/app/error.tsx: sem isso, uma exceção não
 * tratada no admin cai na página de erro genérica do Next.js.
 */
export default function AdminAreaError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="app-error-page">
      <div className="app-error-card">
        <span className="app-error-kicker">ALGO DEU ERRADO</span>
        <h1>Não conseguimos carregar esta tela</h1>
        <p>
          Isso não deveria acontecer. Tente de novo — se persistir, confira os registros do servidor
          antes de repetir a ação.
        </p>
        <div className="app-error-actions">
          <button type="button" className="app-error-retry" onClick={() => reset()}>
            Tentar novamente
          </button>
          <a className="app-error-secondary" href="/admin">
            Voltar à visão geral
          </a>
        </div>
      </div>
    </main>
  );
}
