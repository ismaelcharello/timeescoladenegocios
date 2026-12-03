import Link from "next/link";
import { Icon } from "@/app/app/icons";

type Participant = {
  id: number;
  attendeeType: "member" | "guest";
  displayName: string;
  company: string;
  status: "expected" | "present" | "absent" | "cancelled";
  checkedInAt: string | null;
};

type Data = {
  event: { id: number; title: string; startsAt: string; locationName: string; city: string };
  participants: Participant[];
  summary: { expected: number; present: number; absent: number; cancelled: number; members: number; guests: number; membersPresent: number; guestsPresent: number };
};

const statusLabel: Record<Participant["status"], string> = {
  expected: "Aguardando",
  present: "Presente",
  absent: "Ausente",
  cancelled: "Cancelado",
};

/**
 * Visão de leitura para quem acompanha o evento sem operar a porta — o papel
 * `partner` (sócio) de lib/event-access-policy.ts. Sem botões de check-in: a
 * própria API já recusa a ação, mas mostrar o botão a quem não pode usá-lo é
 * má experiência, não só uma falha de permissão.
 */
export default function EventReportSummary({ data }: { data: Data }) {
  const visible = data.participants.filter((p) => p.status !== "cancelled");
  return (
    <main className="event-checkin-shell">
      <header className="event-checkin-header">
        <div>
          <span>RELATÓRIO · SÓCIO</span>
          <h1>{data.event.title}</h1>
          <p>
            {new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(data.event.startsAt))}
            {data.event.locationName ? ` · ${data.event.locationName}` : ""}
            {data.event.city ? ` · ${data.event.city}` : ""}
          </p>
        </div>
        <div className="event-checkin-header-actions">
          <a className="event-checkin-pdf" href={`/api/admin/events/${data.event.id}/report`}>
            <Icon name="install" size={16} /> Baixar relatório (CSV)
          </a>
        </div>
      </header>

      <section className="event-checkin-summary" aria-label="Resumo do evento">
        <article><span>ESPERADOS</span><strong>{data.summary.expected}</strong></article>
        <article className="present"><span>PRESENTES</span><strong>{data.summary.present}</strong></article>
        <article><span>MEMBROS</span><strong>{data.summary.membersPresent}<b>/{data.summary.members}</b></strong></article>
        <article><span>CONVIDADOS</span><strong>{data.summary.guestsPresent}<b>/{data.summary.guests}</b></strong></article>
      </section>

      <section className="event-checkin-list" aria-label="Lista de participantes (somente leitura)">
        <header><div><span>PARTICIPANTES</span><h2>{visible.length} {visible.length === 1 ? "pessoa" : "pessoas"}</h2></div></header>
        {visible.length ? (
          <ul className="event-report-readonly-list">
            {visible.map((participant) => (
              <li key={participant.id}>
                <strong>{participant.displayName}</strong>
                <span>{participant.attendeeType === "guest" ? "Convidado" : "Membro"}{participant.company ? ` · ${participant.company}` : ""}</span>
                <b className={`member-status ${participant.status}`}>{statusLabel[participant.status]}</b>
              </li>
            ))}
          </ul>
        ) : (
          <div className="event-checkin-empty"><strong>Ninguém inscrito ainda</strong><p>A lista aparece aqui assim que houver inscrições.</p></div>
        )}
      </section>

      <p className="event-checkin-report-hint">
        Como sócio, você acompanha o evento sem operar o check-in. <Link href="/app">Voltar à área de membros</Link>
      </p>
    </main>
  );
}
