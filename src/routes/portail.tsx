import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Building2, FileText, KeyRound, Laptop, LogOut, MonitorUp, Star, Ticket, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { SiteShell } from "@/components/SiteShell";
import {
  CLIENT_ASSETS,
  CLIENT_COLLABORATORS,
  CLIENT_INVOICES,
  CLIENT_LICENSES,
  PERFORMANCE_METRICS,
  appendTicket,
  loadPortalSession,
  loadSavedDiagnostics,
  loadTickets,
  savePortalSession,
  saveTickets,
  type PortalSession,
  type PortalTicket,
  type SavedDiagnostic,
  type TicketPriority,
  type TicketStatus,
} from "@/lib/portal-store";

export const Route = createFileRoute("/portail")({
  head: () => ({
    meta: [
      { title: "Portail client - AXEM IMPACT -360" },
      { name: "description", content: "Authentification client, suivi de performance IA avant/après, gestion des tickets, parc, licences et factures." },
    ],
  }),
  component: Portail,
});

type TileId = "performance" | "tickets" | "parc" | "licences" | "collaborateurs" | "entreprise" | "factures" | "distance" | "avis";

const TILES: { id: TileId; icon: typeof Ticket; title: string; sub: string }[] = [
  { id: "performance", icon: Activity, title: "Performance IA", sub: "Gains avant / après et ROI" },
  { id: "tickets", icon: Ticket, title: "Mes tickets", sub: "Ouvrir et suivre vos demandes" },
  { id: "parc", icon: Laptop, title: "Mon parc", sub: "Vos postes et leur protection" },
  { id: "licences", icon: KeyRound, title: "Mes licences", sub: "Vos licences et abonnements" },
  { id: "collaborateurs", icon: Users, title: "Mes collaborateurs", sub: "Invitations et droits d'accès" },
  { id: "entreprise", icon: Building2, title: "Mon entreprise", sub: "Données et diagnostics enregistrés" },
  { id: "factures", icon: FileText, title: "Mes factures", sub: "Retrouver toutes vos factures" },
  { id: "distance", icon: MonitorUp, title: "Prise en main à distance", sub: "Session d'assistance directe" },
  { id: "avis", icon: Star, title: "Laisser un avis", sub: "Évaluer nos services" },
];

function Portail() {
  const [session, setSession] = useState<PortalSession | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginCode, setLoginCode] = useState("");
  const [activeTile, setActiveTile] = useState<TileId>("performance");
  const [tickets, setTickets] = useState<PortalTicket[]>([]);
  const [diagnostics, setDiagnostics] = useState<SavedDiagnostic[]>([]);
  const [statusFilter, setStatusFilter] = useState<"Tous" | TicketStatus>("Tous");
  const [newTicket, setNewTicket] = useState({ sujet: "", priorite: "Normale" as TicketPriority, message: "" });
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    setSession(loadPortalSession());
    setTickets(loadTickets());
    setDiagnostics(loadSavedDiagnostics());
  }, []);

  const signIn = (email: string, entreprise: string) => {
    const next: PortalSession = { email, entreprise, packActif: "AXEM PERFORMANCE" };
    savePortalSession(next);
    setSession(next);
    setActionMsg(null);
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const cleanEmail = loginEmail.trim();
    if (!cleanEmail) return;
    const domain = cleanEmail.split("@")[1]?.split(".")[0] ?? "Entreprise";
    signIn(cleanEmail, domain.charAt(0).toUpperCase() + domain.slice(1));
  };

  const handleDemoLogin = () => {
    signIn("c.martin@entreprise-demo.fr", "Entreprise Démo");
  };

  const signOut = () => {
    savePortalSession(null);
    setSession(null);
  };

  const createTicket = (e: FormEvent) => {
    e.preventDefault();
    if (!newTicket.sujet.trim() || !session) return;
    const next = appendTicket({
      id: `TCK-${Date.now().toString().slice(-6)}`,
      sujet: newTicket.sujet.trim(),
      priorite: newTicket.priorite,
      statut: "Ouvert",
      date: new Date().toISOString().slice(0, 10),
      auteur: session.email,
      message: newTicket.message.trim() || "Demande ouverte depuis le portail client.",
    });
    setTickets(next);
    setNewTicket({ sujet: "", priorite: "Normale", message: "" });
    setActionMsg("Nouveau ticket créé et ajouté à votre suivi.");
  };

  const cycleTicketStatus = (id: string) => {
    const order: TicketStatus[] = ["Ouvert", "En cours", "Résolu"];
    const next = tickets.map((t) => {
      if (t.id !== id) return t;
      const idx = order.indexOf(t.statut);
      return { ...t, statut: order[(idx + 1) % order.length]! };
    });
    setTickets(next);
    saveTickets(next);
  };

  const filteredTickets = statusFilter === "Tous" ? tickets : tickets.filter((t) => t.statut === statusFilter);

  return (
    <SiteShell
      eyebrow="Portail client"
      title={
        <>
          Votre espace <span className="accent">client</span>
        </>
      }
      lead="Suivez la performance de vos solutions IA (avant/après), gérez vos tickets, votre parc, vos licences et vos synthèses de diagnostic."
    >
      {!session ? (
        <section className="card portal-auth">
          <p className="eyebrow">Connexion sécurisée</p>
          <h2>Accédez à votre espace client AXEM</h2>
          <form className="form" onSubmit={handleLogin}>
            <label>
              E-mail professionnel
              <input required type="email" placeholder="prenom.nom@entreprise.fr" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} />
            </label>
            <label>
              Code d'accès client
              <input required type="password" placeholder="••••••••" value={loginCode} onChange={(e) => setLoginCode(e.target.value)} />
            </label>
            <div className="result__actions form__wide">
              <button className="btn" type="submit">
                Connexion →
              </button>
              <button className="btn btn--ghost" type="button" onClick={handleDemoLogin}>
                Accès démo instantané
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="card portal-bar">
          <div>
            <p className="eyebrow">Connecté · {session.packActif}</p>
            <strong>{session.entreprise}</strong> - <span>{session.email}</span>
          </div>
          <div className="result__actions">
            <Link to="/diagnostic" className="btn btn--ghost">
              Nouveau diagnostic IA
            </Link>
            <button className="btn btn--ghost" type="button" onClick={signOut}>
              <LogOut size={14} aria-hidden="true" /> Déconnexion
            </button>
          </div>
        </section>
      )}

      <div className="tiles">
        {TILES.map((t) => (
          <button
            key={t.id}
            className={`card tile ${activeTile === t.id ? "is-active" : ""}`}
            onClick={() => {
              setActiveTile(t.id);
              setActionMsg(null);
            }}
          >
            <t.icon size={20} strokeWidth={1.4} aria-hidden="true" />
            <strong>{t.title}</strong>
            <span>{t.sub}</span>
          </button>
        ))}
      </div>

      {!session ? (
        <p className="notice" role="status">
          Connectez-vous ou utilisez l'accès démo ci-dessus pour consulter et modifier vos données en direct ({tickets.length} tickets suivis).
        </p>
      ) : (
        <section className="card portal-panel" aria-live="polite">
          {actionMsg && (
            <p className="notice" role="status">
              {actionMsg}
            </p>
          )}

          {activeTile === "performance" && (
            <div>
              <p className="eyebrow">Indicateurs mesurables · Avant / Après intervention</p>
              <h2>Suivi de performance des solutions IA</h2>
              <div className="kpi-table">
                {PERFORMANCE_METRICS.map((m) => (
                  <div key={m.label} className="kpi-row">
                    <strong>{m.label}</strong>
                    <span>Avant : {m.avant}</span>
                    <span className="kpi-row__after">
                      Après : {m.apres} ({m.delta})
                    </span>
                  </div>
                ))}
              </div>
              {diagnostics.length > 0 && (
                <div className="result__block">
                  <h3>Vos derniers diagnostics enregistrés</h3>
                  <div className="kpi-table">
                    {diagnostics.map((d) => (
                      <div key={d.referenceId} className="kpi-row">
                        <strong>
                          {d.referenceId} · {d.entreprise}
                        </strong>
                        <span>
                          {d.packName} · {d.heuresAnnuelles} h/an
                        </span>
                        <span className="kpi-row__after">
                          Économie réaliste {d.economieRealiste.toLocaleString("fr-FR")} €/an (ROI {d.roiPourcent}%) {d.rdv ? `· RDV ${d.rdv}` : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTile === "tickets" && (
            <div>
              <p className="eyebrow">Gestion des demandes</p>
              <h2>Mes tickets ({filteredTickets.length})</h2>
              <div className="choices portal-filters">
                {(["Tous", "Ouvert", "En cours", "Résolu"] as const).map((st) => (
                  <label key={st} className={statusFilter === st ? "is-on" : ""}>
                    <input type="radio" name="ticketFilter" checked={statusFilter === st} onChange={() => setStatusFilter(st)} />
                    {st}
                  </label>
                ))}
              </div>

              <div className="kpi-table">
                {filteredTickets.map((tk) => (
                  <div key={tk.id} className="kpi-row">
                    <div>
                      <strong>
                        {tk.id} - {tk.sujet}
                      </strong>
                      <p className="portal-sub">{tk.message}</p>
                    </div>
                    <span>
                      {tk.date} · Priorité {tk.priorite}
                    </span>
                    <button type="button" className="btn btn--ghost" onClick={() => cycleTicketStatus(tk.id)}>
                      Statut : {tk.statut}
                    </button>
                  </div>
                ))}
              </div>

              <form className="form portal-subform" onSubmit={createTicket}>
                <label>
                  Nouveau ticket - Sujet
                  <input required value={newTicket.sujet} onChange={(e) => setNewTicket((p) => ({ ...p, sujet: e.target.value }))} />
                </label>
                <label>
                  Priorité
                  <select value={newTicket.priorite} onChange={(e) => setNewTicket((p) => ({ ...p, priorite: e.target.value as TicketPriority }))}>
                    <option value="Basse">Basse</option>
                    <option value="Normale">Normale</option>
                    <option value="Urgente">Urgente</option>
                  </select>
                </label>
                <label className="form__wide">
                  Description
                  <textarea rows={2} value={newTicket.message} onChange={(e) => setNewTicket((p) => ({ ...p, message: e.target.value }))} />
                </label>
                <button className="btn" type="submit">
                  Ouvrir le ticket →
                </button>
              </form>
            </div>
          )}

          {activeTile === "parc" && (
            <div>
              <p className="eyebrow">Supervision</p>
              <h2>Mon parc ({CLIENT_ASSETS.length} équipements)</h2>
              <div className="kpi-table">
                {CLIENT_ASSETS.map((a) => (
                  <div key={a.poste} className="kpi-row">
                    <strong>{a.poste}</strong>
                    <span>
                      {a.utilisateur} · {a.os}
                    </span>
                    <span className="kpi-row__after">{a.etat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTile === "licences" && (
            <div>
              <p className="eyebrow">Abonnements</p>
              <h2>Mes licences</h2>
              <div className="kpi-table">
                {CLIENT_LICENSES.map((l) => (
                  <div key={l.produit} className="kpi-row">
                    <strong>{l.produit}</strong>
                    <span>
                      {l.sieges} · Échéance {l.echeance}
                    </span>
                    <span className="kpi-row__after">{l.statut}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTile === "collaborateurs" && (
            <div>
              <p className="eyebrow">Équipe</p>
              <h2>Mes collaborateurs</h2>
              <div className="kpi-table">
                {CLIENT_COLLABORATORS.map((u) => (
                  <div key={u.email} className="kpi-row">
                    <strong>{u.nom}</strong>
                    <span>
                      {u.role} · {u.email}
                    </span>
                    <span className="kpi-row__after">Accès : {u.acces}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTile === "entreprise" && (
            <div>
              <p className="eyebrow">Fiche société</p>
              <h2>{session.entreprise}</h2>
              <p className="site__lead">
                Compte administrateur : {session.email} · Contrat actif : {session.packActif}.
              </p>
              <p>Diagnostics réalisés sur cet espace : {diagnostics.length}</p>
            </div>
          )}

          {activeTile === "factures" && (
            <div>
              <p className="eyebrow">Facturation</p>
              <h2>Mes factures</h2>
              <div className="kpi-table">
                {CLIENT_INVOICES.map((f) => (
                  <div key={f.numero} className="kpi-row">
                    <strong>{f.numero}</strong>
                    <span>
                      {f.date} · {f.libelle}
                    </span>
                    <span className="kpi-row__after">
                      {f.montant} · {f.statut}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTile === "distance" && (
            <div>
              <p className="eyebrow">Téléassistance</p>
              <h2>Prise en main à distance</h2>
              <p className="site__lead">Démarrez une session sécurisée avec un technicien AXEM IMPACT -360 après ouverture d'un ticket.</p>
              <button className="btn" type="button" onClick={() => setActionMsg("Code de session généré : AXEM-749-204 (valable 15 minutes).")}>
                Générer un code de session
              </button>
            </div>
          )}

          {activeTile === "avis" && (
            <div>
              <p className="eyebrow">Satisfaction</p>
              <h2>Laisser un avis sur AXEM IMPACT -360</h2>
              <p className="site__lead">Votre retour nous aide à améliorer l'accompagnement et les automatisations déployées.</p>
              <button className="btn" type="button" onClick={() => setActionMsg("Merci pour votre évaluation ! Votre retour a bien été enregistré.")}>
                Envoyer une recommandation 5 ★
              </button>
            </div>
          )}
        </section>
      )}
    </SiteShell>
  );
}
