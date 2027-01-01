export type TicketStatus = "Ouvert" | "En cours" | "Résolu";
export type TicketPriority = "Basse" | "Normale" | "Urgente";

export type PortalTicket = {
  id: string;
  sujet: string;
  priorite: TicketPriority;
  statut: TicketStatus;
  date: string;
  auteur: string;
  message: string;
};

export type SavedDiagnostic = {
  referenceId: string;
  date: string;
  entreprise: string;
  packName: string;
  heuresAnnuelles: number;
  economieRealiste: number;
  roiPourcent: number;
  rdv?: string;
};

export type PortalSession = {
  email: string;
  entreprise: string;
  packActif: string;
};

const STORAGE_TICKETS = "axem_portal_tickets_v1";
const STORAGE_SESSION = "axem_portal_session_v1";
const STORAGE_DIAGNOSTICS = "axem_portal_diagnostics_v1";

export const INITIAL_TICKETS: PortalTicket[] = [
  {
    id: "TCK-202612-A1",
    sujet: "Connexion automatique CRM -> facturation",
    priorite: "Normale",
    statut: "Résolu",
    date: "2026-12-18",
    auteur: "Direction Opérations",
    message: "Synchronisation des devis signés vers l'ERP activée et vérifiée.",
  },
  {
    id: "TCK-202612-B4",
    sujet: "Règle de tri e-mails entrants SAV",
    priorite: "Urgente",
    statut: "En cours",
    date: "2026-12-29",
    auteur: "Service Client",
    message: "Affinage du routage automatique pour les demandes prioritaires.",
  },
];

export const CLIENT_ASSETS = [
  { poste: "WKS-DIR-01", utilisateur: "C. Martin", os: "Windows 11 Pro", etat: "Protégé · Agent actif" },
  { poste: "WKS-COM-04", utilisateur: "L. Bernard", os: "macOS Sequoia", etat: "Protégé · Agent actif" },
  { poste: "WKS-FIN-02", utilisateur: "S. Moreau", os: "Windows 11 Pro", etat: "Protégé · Sauvegarde OK" },
  { poste: "SRV-AUTO-01", utilisateur: "Passerelle IA", os: "Linux LTS", etat: "En ligne · 99,98 %" },
];

export const CLIENT_LICENSES = [
  { produit: "AXEM PERFORMANCE - Suite IA", sieges: "12 / 15 actifs", echeance: "2027-06-30", statut: "Actif" },
  { produit: "Microsoft 365 Business Premium", sieges: "15 / 15 actifs", echeance: "2027-03-15", statut: "Actif" },
  { produit: "Connecteur CRM / ERP Temps Réel", sieges: "Illimité", echeance: "2027-06-30", statut: "Actif" },
];

export const CLIENT_COLLABORATORS = [
  { nom: "Claire Martin", role: "Administratrice", email: "c.martin@entreprise.fr", acces: "Complet" },
  { nom: "Lucas Bernard", role: "Responsable Commercial", email: "l.bernard@entreprise.fr", acces: "CRM & Rapports" },
  { nom: "Sarah Moreau", role: "Responsable Finance", email: "s.moreau@entreprise.fr", acces: "Factures & KPIs" },
];

export const CLIENT_INVOICES = [
  { numero: "FAC-2026-118", date: "2026-12-01", libelle: "Abonnement AXEM PERFORMANCE - Décembre", montant: "640,00 € HT", statut: "Payée" },
  { numero: "FAC-2026-104", date: "2026-11-01", libelle: "Abonnement AXEM PERFORMANCE - Novembre", montant: "640,00 € HT", statut: "Payée" },
  { numero: "FAC-2026-089", date: "2026-10-12", libelle: "Déploiement Automatisation Devis & Tri", montant: "3 200,00 € HT", statut: "Payée" },
];

export const PERFORMANCE_METRICS = [
  { label: "Heures libérées / mois", avant: "0 h", apres: "84 h / mois", delta: "+84 h" },
  { label: "Délai moyen de traitement", avant: "4 h 20 min", apres: "18 min", delta: "-93 %" },
  { label: "Taux d'erreurs de ressaisie", avant: "6,8 %", apres: "0,4 %", delta: "-94 %" },
  { label: "ROI cumulé depuis déploiement", avant: "-", apres: "+215 %", delta: "Rentabilisé en 4,1 mois" },
];

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadPortalSession(): PortalSession | null {
  if (typeof window === "undefined") return null;
  return safeParse<PortalSession | null>(window.localStorage.getItem(STORAGE_SESSION), null);
}

export function savePortalSession(session: PortalSession | null) {
  if (typeof window === "undefined") return;
  if (!session) window.localStorage.removeItem(STORAGE_SESSION);
  else window.localStorage.setItem(STORAGE_SESSION, JSON.stringify(session));
}

export function loadTickets(): PortalTicket[] {
  if (typeof window === "undefined") return INITIAL_TICKETS;
  return safeParse<PortalTicket[]>(window.localStorage.getItem(STORAGE_TICKETS), INITIAL_TICKETS);
}

export function saveTickets(tickets: PortalTicket[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_TICKETS, JSON.stringify(tickets));
}

export function appendTicket(ticket: PortalTicket): PortalTicket[] {
  const next = [ticket, ...loadTickets()];
  saveTickets(next);
  return next;
}

export function loadSavedDiagnostics(): SavedDiagnostic[] {
  if (typeof window === "undefined") return [];
  return safeParse<SavedDiagnostic[]>(window.localStorage.getItem(STORAGE_DIAGNOSTICS), []);
}

export function saveDiagnosticRecord(record: SavedDiagnostic) {
  if (typeof window === "undefined") return;
  const next = [record, ...loadSavedDiagnostics()].slice(0, 10);
  window.localStorage.setItem(STORAGE_DIAGNOSTICS, JSON.stringify(next));
}
