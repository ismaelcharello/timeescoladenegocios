"use client";

import { useEffect } from "react";
import "./error-state.css";

/**
 * Só dispara para uma exceção no próprio RootLayout (app/layout.tsx) ou fora
 * de qualquer segmento com error.tsx próprio — por isso define <html>/<body>:
 * substitui o layout raiz inteiro, que não roda quando ele é a causa do erro.
 * Sem design-tokens.css carregado aqui, error-state.css já tem fallback
 * literal em cada var() (mesmo padrão de offline.css), então funciona sozinho.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <main className="app-error-page">
          <div className="app-error-card">
            <span className="app-error-kicker">ALGO DEU ERRADO</span>
            <h1>A TIME não conseguiu carregar</h1>
            <p>
              Isso não deveria acontecer. Tente de novo — se persistir, confira sua internet e volte
              mais tarde.
            </p>
            <div className="app-error-actions">
              <button type="button" className="app-error-retry" onClick={() => reset()}>
                Tentar novamente
              </button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
