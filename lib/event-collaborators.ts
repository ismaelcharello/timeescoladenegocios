import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { eventAttendees, eventCollaborators, events } from "@/db/schema";
import type { RequestIdentity } from "@/lib/auth";
import { resolveEventAccess, type CollaboratorRole, type EventAccess } from "@/lib/event-access-policy";
import { eventSummaryFromRows } from "@/lib/event-checkin-store";

export type { CollaboratorRole, EventAccess } from "@/lib/event-access-policy";
export { COLLABORATOR_ROLES } from "@/lib/event-access-policy";

export type EventCollaborator = {
  id: number;
  eventId: number;
  memberEmail: string;
  role: CollaboratorRole;
  addedByEmail: string;
  createdAt: string;
};

async function lookupRole(eventId: number, email: string): Promise<CollaboratorRole | null> {
  if (!email) return null;
  const [row] = await getDb()
    .select({ role: eventCollaborators.role })
    .from(eventCollaborators)
    .where(and(eq(eventCollaborators.eventId, eventId), eq(eventCollaborators.memberEmail, email.toLowerCase())))
    .limit(1);
  return (row?.role as CollaboratorRole | undefined) ?? null;
}

/** Ponto único: toda rota que mexe com um evento específico passa por aqui. */
export async function getEventAccess(identity: RequestIdentity | null, eventId: number): Promise<EventAccess> {
  if (!identity) return resolveEventAccess(false, null);
  if (identity.canManageEvents) return resolveEventAccess(true, null);
  const role = await lookupRole(eventId, identity.email);
  return resolveEventAccess(false, role);
}

export async function listEventCollaborators(eventId: number): Promise<EventCollaborator[]> {
  const rows = await getDb().select().from(eventCollaborators).where(eq(eventCollaborators.eventId, eventId));
  return rows.map((row) => ({ ...row, role: row.role as CollaboratorRole }));
}

export async function addEventCollaborator(eventId: number, email: string, role: CollaboratorRole, addedByEmail: string): Promise<EventCollaborator> {
  const normalized = email.trim().toLowerCase();
  const [row] = await getDb()
    .insert(eventCollaborators)
    .values({ eventId, memberEmail: normalized, role, addedByEmail })
    .onConflictDoUpdate({ target: [eventCollaborators.eventId, eventCollaborators.memberEmail], set: { role, addedByEmail } })
    .returning();
  return { ...row, role: row.role as CollaboratorRole };
}

export async function removeEventCollaborator(eventId: number, collaboratorId: number): Promise<boolean> {
  const [removed] = await getDb()
    .delete(eventCollaborators)
    .where(and(eq(eventCollaborators.id, collaboratorId), eq(eventCollaborators.eventId, eventId)))
    .returning({ id: eventCollaborators.id });
  return Boolean(removed);
}

/**
 * Eventos onde esta pessoa é colaboradora (por e-mail), com o papel e um
 * resumo de presença. Usado em /admin para alguém que NÃO tem acesso global
 * enxergar só os eventos dos quais participa da equipe — nunca a lista toda.
 */
export async function listMyManagedEvents(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return [];
  const db = getDb();
  const rows = await db
    .select({ eventId: eventCollaborators.eventId, role: eventCollaborators.role })
    .from(eventCollaborators)
    .where(eq(eventCollaborators.memberEmail, normalized));
  if (!rows.length) return [];
  const eventIds = rows.map((row) => row.eventId);
  const [eventRows, attendeeRows] = await Promise.all([
    db.select().from(events).where(inArray(events.id, eventIds)).orderBy(desc(events.startsAt)),
    db.select().from(eventAttendees).where(inArray(eventAttendees.eventId, eventIds)),
  ]);
  const roleByEvent = new Map(rows.map((row) => [row.eventId, row.role as CollaboratorRole]));
  return eventRows.map((event) => ({
    ...event,
    role: roleByEvent.get(event.id) ?? null,
    summary: eventSummaryFromRows(attendeeRows.filter((attendee) => attendee.eventId === event.id)),
  }));
}
