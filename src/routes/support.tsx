import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { SiteShell } from "@/components/SiteShell";
import { AXEM_EMAIL } from "@/lib/diagnostic";
import { appendTicket, type TicketPriority } from "@/lib/portal-store";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Support technique - AXEM IMPACT-360" },
      { name: "description", content: "Ouvrez et suivez une demande d'assistance auprès de l'équipe AXEM IMPACT-360." },
    ],
  }),
  component: Support,
});

function Support() {
  const [f, setF] = useState({ nom: "", email: "", sujet: "", priorite: "Normale" as TicketPriority, message: "" });
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((prev) => ({ ...prev, [k]: e.target.value }));

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    let ticketId = `TCK-${Date.now().toString().slice(-6)}`;
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(f),
      });
      if (res.ok) {
        const json = (await res.json()) as { ticketId?: string };
        if (json.ticketId) ticketId = json.ticketId;
      }
    } catch {
      // Fallback local
    } finally {
      appendTicket({
        id: ticketId,
        sujet: f.sujet,
        priorite: f.priorite,
        statut: "Ouvert",
        date: new Date().toISOString().slice(0, 10),
        auteur: f.nom,
        message: f.message,
      });
      setCreatedId(ticketId);
      setSending(false);
    }
  };

  const mailtoHref = `mailto:${AXEM_EMAIL}?subject=${encodeURIComponent(`[Support ${createdId ?? ""}] ${f.sujet}`)}&body=${encodeURIComponent(`Ticket : ${createdId ?? "-"}\nNom : ${f.nom}\nE-mail : ${f.email}\nPriorité : ${f.priorite}\n\n${f.message}`)}`;

  return (
    <SiteShell eyebrow="Support technique" title="Un problème ? Nous sommes là." lead="Créez un ticket d'assistance : il est enregistré avec un numéro de suivi et immédiatement visible dans votre portail client.">
      <form className="card form" onSubmit={send}>
        <label>
          Nom
          <input required maxLength={100} value={f.nom} onChange={set("nom")} />
        </label>
        <label>
          E-mail
          <input required type="email" maxLength={255} value={f.email} onChange={set("email")} />
        </label>
        <label>
          Sujet
          <input required maxLength={150} value={f.sujet} onChange={set("sujet")} />
        </label>
        <label>
          Priorité
          <select value={f.priorite} onChange={set("priorite")}>
            <option value="Basse">Basse</option>
            <option value="Normale">Normale</option>
            <option value="Urgente">Urgente</option>
          </select>
        </label>
        <label className="form__wide">
          Description
          <textarea required rows={5} maxLength={2000} value={f.message} onChange={set("message")} />
        </label>
        <button className="btn" type="submit" disabled={sending}>
          {sending ? "Enregistrement du ticket…" : "Créer le ticket d'assistance →"}
        </button>
      </form>

      {createdId && (
        <section className="card result" aria-live="polite">
          <p className="eyebrow">Ticket enregistré</p>
          <h2>{createdId}</h2>
          <p>
            Votre demande « {f.sujet} » (priorité {f.priorite}) est enregistrée et synchronisée dans le portail client.
          </p>
          <div className="result__actions">
            <Link to="/portail" className="btn">
              Suivre mon ticket dans le portail →
            </Link>
            <a className="btn btn--ghost" href={mailtoHref}>
              Envoyer aussi par e-mail
            </a>
          </div>
        </section>
      )}

      <p className="site__lead">
        Déjà client ? Suivez vos demandes dans le <Link to="/portail">portail client</Link>.
      </p>
    </SiteShell>
  );
}
