/**
 * Tutorial de primeiro acesso (Fase C.1 do docs/PLANO-DE-ACAO.md): 4 passos
 * (perfil, cursos, conexões, eventos), dispensável e lembrado por aparelho.
 * Lógica pura e testável, no mesmo espírito de lib/pwa-install.ts — o
 * componente (app/app/member-tutorial.tsx) só lê/escreve o localStorage e
 * delega a decisão para cá.
 */

export const MEMBER_TUTORIAL_STORAGE_KEY = "time-tutorial-seen";
export const MEMBER_TUTORIAL_SEEN_VALUE = "1";

export type TutorialStep = {
  id: "perfil" | "cursos" | "conexoes" | "eventos";
  title: string;
  description: string;
  href: string;
};

export const MEMBER_TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: "perfil",
    title: "Complete seu perfil",
    description: "Preencha nome, WhatsApp, cidade e segmento para liberar a área de membros e aparecer no diretório.",
    href: "/app/cadastro",
  },
  {
    id: "cursos",
    title: "Explore os cursos",
    description: "As formações da TIME ficam aqui, organizadas por módulo e aula.",
    href: "/app/cursos",
  },
  {
    id: "conexoes",
    title: "Encontre conexões",
    description: "O TIME Match sugere outros membros com base no que você oferece e procura.",
    href: "/app/conexoes",
  },
  {
    id: "eventos",
    title: "Participe dos eventos",
    description: "Inscreva-se nos encontros da TIME e tenha seu ingresso com QR Code direto no app.",
    href: "/app/eventos",
  },
];

/** `null`/ausente = nunca visto neste aparelho; qualquer outro valor que não seja o marcador exato também conta como não visto (defensivo contra valor corrompido). */
export function hasSeenMemberTutorial(storedValue: string | null | undefined): boolean {
  return storedValue === MEMBER_TUTORIAL_SEEN_VALUE;
}
