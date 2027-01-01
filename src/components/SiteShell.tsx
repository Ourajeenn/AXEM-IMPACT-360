import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/cinzel/400.css";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, FolderCog, Grid2x2, Lock, Mail, MonitorCheck, Sparkles, Users } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BRAND, BRAND_FULL } from "@/atelier/data";
import { AXEM_EMAIL } from "@/lib/diagnostic";

export const SITE_LINKS = [
  { to: "/diagnostic", label: "Diagnostic" },
  { to: "/consolid3", label: "Consolid3" },
  { to: "/portail", label: "Portail client" },
] as const;

type DropdownId = "offres" | "services" | "apropos" | "contact" | null;

const OFFRE_CARDS = [
  {
    icon: FolderCog,
    title: "Infogérance",
    desc: "Cybersécurité, productivité, conformité",
    to: "/consolid3" as const,
  },
  {
    icon: Grid2x2,
    title: "Migration vers Microsoft 365",
    desc: "Passez à Microsoft 365 en toute sérénité",
    to: "/consolid3" as const,
  },
  {
    icon: Lock,
    title: "Cybersécurité",
    desc: "Évaluez et atténuez les risques liés à votre sécurité",
    to: "/consolid3" as const,
  },
  {
    icon: Users,
    title: "Délégation de personnel cogérés",
    desc: "Assistance et maintenance",
    to: "/consolid3" as const,
  },
];

const SERVICE_CARDS = [
  {
    icon: Sparkles,
    title: "Diagnostic IA & ROI",
    desc: "Audit initial et synthèse PDF en 4 étapes",
    to: "/diagnostic" as const,
  },
  {
    icon: MonitorCheck,
    title: "Consolid3",
    desc: "Essential, Performance & Strategic",
    to: "/consolid3" as const,
  },
  {
    icon: Users,
    title: "Portail client",
    desc: "Tickets, parc, licences et KPIs avant/après",
    to: "/portail" as const,
  },
  {
    icon: FolderCog,
    title: "Ouvrir une demande",
    desc: "Déclarer un incident ou besoin d'assistance",
    to: "/support" as const,
  },
];

const APROPOS_CARDS = [
  {
    title: "A - Analyser",
    desc: "Comprendre les besoins, les processus et les opportunités.",
    to: "/diagnostic" as const,
  },
  {
    title: "X - eXplorer",
    desc: "Explorer les possibilités offertes par l'intelligence artificielle.",
    to: "/consolid3" as const,
  },
  {
    title: "E - Expérimenter",
    desc: "Concevoir, tester et déployer des solutions concrètes.",
    to: "/consolid3" as const,
  },
  {
    title: "M - Mesurer",
    desc: "Évaluer les résultats et faire évoluer les solutions.",
    to: "/portail" as const,
  },
];

export function SiteHeader({
  floating = false,
  onBrandClick,
  onContactClick,
}: {
  floating?: boolean;
  onBrandClick?: () => void;
  onContactClick?: () => void;
}) {
  const [open, setOpen] = useState<DropdownId>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const toggle = (id: Exclude<DropdownId, null>) => setOpen((cur) => (cur === id ? null : id));

  return (
    <div ref={wrapRef} className={`mega-wrap ${floating ? "is-floating" : ""}`}>
      <header className="mega-bar">
        {onBrandClick ? (
          <button type="button" className="mega-brand" onClick={onBrandClick} aria-label={`${BRAND_FULL} - retour à l'arrivée`}>
            <strong>{BRAND}</strong>
            <span>IMPACT -360</span>
          </button>
        ) : (
          <Link to="/" className="mega-brand">
            <strong>{BRAND}</strong>
            <span>IMPACT -360</span>
          </Link>
        )}

        <nav className="mega-nav" aria-label="Menu principal">
          <button type="button" className={`mega-link ${open === "offres" ? "is-open" : ""}`} aria-expanded={open === "offres"} onClick={() => toggle("offres")}>
            Nos offres <ChevronDown size={14} aria-hidden="true" />
          </button>
          <button type="button" className={`mega-link ${open === "services" ? "is-open" : ""}`} aria-expanded={open === "services"} onClick={() => toggle("services")}>
            Nos services <ChevronDown size={14} aria-hidden="true" />
          </button>
          <button type="button" className={`mega-link ${open === "apropos" ? "is-open" : ""}`} aria-expanded={open === "apropos"} onClick={() => toggle("apropos")}>
            À propos <ChevronDown size={14} aria-hidden="true" />
          </button>
          <span className="mega-sep" aria-hidden="true" />
          <Link to="/portail" className="mega-link" activeProps={{ className: "mega-link is-active" }} onClick={() => setOpen(null)}>
            Portail client <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </nav>

        <div className="mega-actions">
          <Link to="/diagnostic" className="mega-cta" onClick={() => setOpen(null)}>
            Devis en ligne
          </Link>
          <button
            type="button"
            className={`mega-contact ${open === "contact" ? "is-open" : ""}`}
            aria-expanded={open === "contact"}
            onClick={() => {
              if (onContactClick) {
                setOpen(null);
                onContactClick();
              } else {
                toggle("contact");
              }
            }}
          >
            Contact <ChevronDown size={14} aria-hidden="true" />
          </button>
        </div>
      </header>

      {open === "offres" && (
        <div className="mega-panel" role="region" aria-label="Nos offres">
          <div className="mega-grid">
            {OFFRE_CARDS.map((card) => (
              <Link key={card.title} to={card.to} className="mega-card" onClick={() => setOpen(null)}>
                <card.icon size={28} strokeWidth={1.6} aria-hidden="true" />
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {open === "services" && (
        <div className="mega-panel" role="region" aria-label="Nos services">
          <div className="mega-grid">
            {SERVICE_CARDS.map((card) => (
              <Link key={card.title} to={card.to} className="mega-card" onClick={() => setOpen(null)}>
                <card.icon size={28} strokeWidth={1.6} aria-hidden="true" />
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {open === "apropos" && (
        <div className="mega-panel" role="region" aria-label="Méthode AXEM">
          <div className="mega-grid">
            {APROPOS_CARDS.map((card) => (
              <Link key={card.title} to={card.to} className="mega-card" onClick={() => setOpen(null)}>
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {open === "contact" && (
        <div className="mega-panel mega-panel--compact" role="region" aria-label="Contact AXEM">
          <div className="mega-grid mega-grid--2">
            <Link to="/diagnostic" className="mega-card" onClick={() => setOpen(null)}>
              <Sparkles size={24} strokeWidth={1.6} aria-hidden="true" />
              <strong>Diagnostic & prise de rendez-vous</strong>
              <span>Estimez votre ROI et choisissez un créneau</span>
            </Link>
            <a href={`mailto:${AXEM_EMAIL}`} className="mega-card" onClick={() => setOpen(null)}>
              <Mail size={24} strokeWidth={1.6} aria-hidden="true" />
              <strong>{AXEM_EMAIL}</strong>
              <span>Écrire directement à l'équipe AXEM</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export function SiteShell({ eyebrow, title, lead, children }: { eyebrow: string; title: ReactNode; lead?: string; children: ReactNode }) {
  return (
    <div className="site">
      <SiteHeader />
      <main className="site__main">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="site__title">{title}</h1>
        {lead && <p className="site__lead">{lead}</p>}
        {children}
      </main>
    </div>
  );
}
