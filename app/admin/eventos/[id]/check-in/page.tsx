import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getEventAccess } from "@/lib/event-collaborators";
import { getCheckInEvent } from "@/lib/event-checkin-store";
import CheckInConsole from "./check-in-console";
import EventReportSummary from "./event-report-summary";
import TimeLogo from "@/app/time-logo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Check-in de evento | TIME Escola de Negócios",
  description: "Controle de presença administrativo da TIME.",
};

export default async function EventCheckInPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const eventId = Number(id);
  const user = await requireUser(`/admin/eventos/${id}/check-in`);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return <main className="event-checkin-denied"><section><TimeLogo variant="blue" className="event-checkin-state-logo" /><span>ÁREA RESTRITA</span><h1>Evento inválido.</h1><Link href="/app">Ir para a área de membros</Link></section></main>;
  }

  // Acesso global (app_roles) ou papel desta pessoa NESTE evento
  // (lib/event-collaborators.ts): organizador/check-in operam a porta,
  // sócio só acompanha o relatório.
  const access = await getEventAccess(user, eventId);
  if (!access.canCheckIn && !access.canViewReport) {
    return <main className="event-checkin-denied"><section><TimeLogo variant="blue" className="event-checkin-state-logo" /><span>ÁREA RESTRITA</span><h1>Permissão de evento necessária.</h1><p>Check-in, convidados e presença só ficam disponíveis para a coordenação ou para a equipe cadastrada neste evento.</p><Link href="/app">Ir para a área de membros</Link></section></main>;
  }

  if (!access.canCheckIn) {
    const data = await getCheckInEvent(eventId);
    if (!data) {
      return <main className="event-checkin-denied"><section><TimeLogo variant="blue" className="event-checkin-state-logo" /><span>ÁREA RESTRITA</span><h1>Evento não encontrado.</h1><Link href="/app">Ir para a área de membros</Link></section></main>;
    }
    return <EventReportSummary data={data} />;
  }

  return <CheckInConsole eventId={eventId} userRole={user.role} />;
}
