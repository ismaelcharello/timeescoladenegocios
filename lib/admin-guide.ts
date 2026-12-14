/**
 * Guia no produto para o admin (Fase C.2 do docs/PLANO-DE-ACAO.md): um cartão
 * dispensável, com os passos de "como publicar um curso" / "como organizar um
 * evento", lembrado por aparelho. Mesmo espírito de lib/member-tutorial.ts,
 * mas um cartão por tela em vez de um tour de várias etapas.
 */

export const ADMIN_GUIDE_SEEN_VALUE = "1";

export function adminGuideStorageKey(id: string): string {
  return `time-admin-guide-${id}-seen`;
}

/** `null`/ausente = nunca visto neste aparelho; qualquer valor que não seja o marcador exato também conta como não visto (defensivo contra valor corrompido). */
export function hasSeenAdminGuide(storedValue: string | null | undefined): boolean {
  return storedValue === ADMIN_GUIDE_SEEN_VALUE;
}

export type AdminGuideContent = { id: string; title: string; steps: string[] };

export const ADMIN_GUIDE_COURSES: AdminGuideContent = {
  id: "cursos",
  title: "Como publicar um curso",
  steps: [
    "Clique em “Criar novo curso” e preencha título, professor e a capa (thumbnail).",
    "Abra “Gerenciar conteúdo” para criar os módulos e as aulas, com vídeo (Vimeo/YouTube não listado) e materiais de apoio.",
    "Revise as aulas como rascunho quantas vezes precisar — elas só aparecem para os membros quando o curso estiver como “Publicado”.",
  ],
};

export const ADMIN_GUIDE_EVENTS: AdminGuideContent = {
  id: "eventos",
  title: "Como organizar um evento",
  steps: [
    "Clique em “Novo evento” e preencha data, local, capacidade e a capa (banner).",
    "Salve como rascunho para revisar; o evento só aparece para os membros quando estiver como “Publicado”.",
    "Depois de criado, adicione a equipe do evento (organizador, check-in, sócio) para liberar o painel de portaria e o relatório de presença.",
  ],
};
