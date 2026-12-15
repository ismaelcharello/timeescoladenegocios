/**
 * Transforma o erro de um `catch` de `fetch` numa mensagem em português para
 * o usuário. Sem isso, uma falha de rede real (sem internet, DNS fora do ar)
 * vaza a mensagem crua do navegador — "Failed to fetch" (Chrome),
 * "NetworkError when attempting to fetch resource" (Firefox) ou "Load
 * failed" (Safari) — em inglês, direto na tela. Medido ao vivo: com o fetch
 * falhando como offline, o botão "Marcar como concluída" mostrava
 * literalmente "Failed to fetch" ao lado do botão.
 */

const SEM_CONEXAO = "Sem conexão com a internet. Verifique sua rede e tente de novo.";

function pareceFalhaDeRede(error: unknown): boolean {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return true;
  if (!(error instanceof TypeError)) return false;
  return /failed to fetch|networkerror|load failed|network request failed/i.test(error.message);
}

/**
 * Mesmo uso do padrão já espalhado pelo app:
 * `catch (error) { setErro(error instanceof Error ? error.message : "...") }`
 * vira `catch (error) { setErro(friendlyErrorMessage(error, "...")) }`.
 * Erros de API (resposta recebida, mas com status de erro) continuam usando
 * a mensagem em português que a própria rota já devolve em `error.message`.
 */
export function friendlyErrorMessage(error: unknown, fallback: string): string {
  if (pareceFalhaDeRede(error)) return SEM_CONEXAO;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
