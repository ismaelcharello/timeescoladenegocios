"use client";

import { useEffect } from "react";
import "../error-state.css";

/**
 * Sem este arquivo, qualquer exceção não tratada numa tela de membro cai na
 * página de erro genérica do Next.js (sem marca, sem "tentar de novo"). Fica
 * fora do MemberShell de propósito: um boundary de erro precisa funcionar
 * mesmo que a sessão ou os dados que o shell depende tenham sido a causa da
 * falha.
 */
export default function MemberAreaError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="app-error-page">
      <div className="app-error-card">
        <span className="app-error-kicker">ALGO DEU ERRADO</span>
        <h1>Não conseguimos carregar esta tela</h1>
        <p>
          Isso não deveria acontecer. Tente de novo — se persistir, volte para o início e avise a
          equipe TIME.
        </p>
        <div className="app-error-actions">
          <button type="button" className="app-error-retry" onClick={() => reset()}>
            Tentar novamente
          </button>
          <a className="app-error-secondary" href="/app">
            Voltar ao início
          </a>
        </div>
      </div>
    </main>
  );
}
