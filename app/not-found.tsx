import type { Metadata } from "next";
import Link from "next/link";
import "./error-state.css";

export const metadata: Metadata = { title: "Página não encontrada | TIME Escola de Negócios" };

/**
 * Sem isso, qualquer rota sem match (ex.: /admin/eventos direto, sem passar
 * pelas abas internas) caía no "Not Found" cru e sem marca do Next.js.
 */
export default function NotFound() {
  return (
    <main className="app-error-page">
      <div className="app-error-card">
        <span className="app-error-kicker">PÁGINA NÃO ENCONTRADA</span>
        <h1>Não achamos esta página</h1>
        <p>O endereço pode ter mudado ou nunca existiu. Volte para o início e continue por lá.</p>
        <div className="app-error-actions">
          <Link className="app-error-retry" href="/">
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
