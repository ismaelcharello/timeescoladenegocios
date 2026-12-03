/**
 * Regra PURA de autorização por evento, sem rede nem banco — por isso
 * testável em isolamento. `lib/event-collaborators.ts` busca o papel no D1 e
 * aplica esta regra.
 */
export type CollaboratorRole = "organizer" | "checkin" | "partner";
export const COLLABORATOR_ROLES: readonly CollaboratorRole[] = ["organizer", "checkin", "partner"];

export type EventAccess = {
  role: CollaboratorRole | null;
  /** Gerir a equipe do evento (adicionar/remover colaboradores) e editar o evento. */
  canManageTeam: boolean;
  /** Abrir o console de check-in e registrar presença/convidados. */
  canCheckIn: boolean;
  /** Ver o relatório e o resumo do evento, sem poder registrar presença. */
  canViewReport: boolean;
};

const NONE: EventAccess = { role: null, canManageTeam: false, canCheckIn: false, canViewReport: false };

/**
 * `globalCanManage` vem de `identity.canManageEvents` (app_roles: admin,
 * super_admin, coordinator) e sempre vale em TODOS os eventos — nada aqui
 * reduz esse acesso. `role` é o papel desta pessoa NESTE evento específico.
 */
export function resolveEventAccess(globalCanManage: boolean, role: CollaboratorRole | null): EventAccess {
  if (globalCanManage) return { role, canManageTeam: true, canCheckIn: true, canViewReport: true };
  switch (role) {
    case "organizer":
      return { role, canManageTeam: true, canCheckIn: true, canViewReport: true };
    case "checkin":
      return { role, canManageTeam: false, canCheckIn: true, canViewReport: true };
    case "partner":
      // Sócio acompanha o evento, mas não é quem deveria liberar a entrada de alguém.
      return { role, canManageTeam: false, canCheckIn: false, canViewReport: true };
    case null:
    default:
      return NONE;
  }
}
