import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { events } from "@/db/schema";
import { getRequestIdentity } from "@/lib/auth";
import { addEventCollaborator, getEventAccess, listEventCollaborators, removeEventCollaborator } from "@/lib/event-collaborators";
import { COLLABORATOR_ROLES } from "@/lib/event-access-policy";

export const dynamic = "force-dynamic";

const addSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  role: z.enum(COLLABORATOR_ROLES as [string, ...string[]]),
});

function eventIdFrom(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Quem pode VER e gerenciar a equipe: acesso global ou organizador deste evento. */
async function authorizeTeamManagement(request: Request, eventId: number) {
  const identity = await getRequestIdentity(request);
  const access = await getEventAccess(identity, eventId);
  return access.canManageTeam ? identity : null;
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const eventId = eventIdFrom(id);
  if (!eventId) return Response.json({ error: "Evento inválido." }, { status: 400 });
  const identity = await authorizeTeamManagement(request, eventId);
  if (!identity) return Response.json({ error: "Gerenciar a equipe exige ser organizador deste evento." }, { status: 403 });
  const collaborators = await listEventCollaborators(eventId);
  return Response.json({ collaborators });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const eventId = eventIdFrom(id);
  if (!eventId) return Response.json({ error: "Evento inválido." }, { status: 400 });
  const identity = await authorizeTeamManagement(request, eventId);
  if (!identity) return Response.json({ error: "Gerenciar a equipe exige ser organizador deste evento." }, { status: 403 });

  const [event] = await getDb().select({ id: events.id }).from(events).where(eq(events.id, eventId)).limit(1);
  if (!event) return Response.json({ error: "Evento não encontrado." }, { status: 404 });

  const parsed = addSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Informe um e-mail válido e um papel (organizador, check-in ou sócio)." }, { status: 422 });

  try {
    const collaborator = await addEventCollaborator(eventId, parsed.data.email, parsed.data.role as never, identity.email);
    return Response.json({ collaborator }, { status: 201 });
  } catch (error) {
    console.error("event-collaborators:add failed", error);
    return Response.json({ error: "Não foi possível adicionar o colaborador." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const eventId = eventIdFrom(id);
  if (!eventId) return Response.json({ error: "Evento inválido." }, { status: 400 });
  const identity = await authorizeTeamManagement(request, eventId);
  if (!identity) return Response.json({ error: "Gerenciar a equipe exige ser organizador deste evento." }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { collaboratorId?: number } | null;
  const collaboratorId = Number(body?.collaboratorId);
  if (!Number.isInteger(collaboratorId) || collaboratorId <= 0) return Response.json({ error: "Colaborador inválido." }, { status: 400 });

  const removed = await removeEventCollaborator(eventId, collaboratorId);
  if (!removed) return Response.json({ error: "Colaborador não encontrado neste evento." }, { status: 404 });
  return Response.json({ removed: true });
}
