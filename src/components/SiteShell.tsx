import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/cinzel/400.css";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Bot,
  Calendar,
  ChevronDown,
  ClipboardCheck,
  Compass,
  FolderCog,
  GraduationCap,
  Layers,
  LifeBuoy,
  Mail,
  Menu,
  MonitorCheck,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BRAND, BRAND_FULL } from "@/atelier/data";
import { AXEM_EMAIL } from "@/lib/diagnostic";

export const CAL_BOOKING_URL = "https://cal.com/clement-predo-pwh2dk/echange-30min";

export const SITE_LINKS = [
  { to: "/diagnostic", label: "Diagnostic" },
  { to: "/consolid3", label: "Accompagnement" },
  { to: "/cas-pratique", label: "Cas pratique" },
  { to: "/portail", label: "Portail client" },
] as const;

type DropdownId = "offres" | "services" | "accompagnement" | "contact" | null;

const OFFRE_CARDS = [
  {
    icon: GraduationCap,
    title: "1. Formation IA en entreprise",
    desc: "Sensibilisation dirigeants, adoption et ateliers pratiques par métier.",
    to: "/consolid3" as const,
  },
  {
    icon: ClipboardCheck,
    title: "2. Audit et diagnostic IA",
    desc: "Analyse des tâches réelles, faisabilité et calcul de capacité libérable.",
    to: "/diagnostic" as const,
  },
  {
    icon: Bot,
    title: "3. Automatisation et agents IA",
    desc: "Workflows fiabilisés, tri, extraction documentaire et assistants métier.",
    to: "/consolid3" as const,
  },
  {
    icon: Wrench,
    title: "4. Outils IA sur mesure",
    desc: "Interconnexion API, interfaces internes et connecteurs adaptés à vos logiciels.",
    to: "/diagnostic" as const,
  },
];

const SERVICE_CARDS = [
  {
    icon: Sparkles,
    title: "1. Diagnostic IA & plan d'action",
    desc: "Questionnaire métier, évaluation de faisabilité et synthèse PDF 1 page.",
    to: "/diagnostic" as const,
  },
  {
    icon: Layers,
    title: "2. Formules d'accompagnement",
    desc: "Essentiel, Performance et Partenaire adaptés à votre maturité.",
    to: "/consolid3" as const,
  },
  {
    icon: MonitorCheck,
    title: "3. Espace client & suivi",
    desc: "Indicateurs avant/après, suivi d'adoption et gouvernance des solutions.",
    to: "/portail" as const,
  },
  {
    icon: LifeBuoy,
    title: "4. Support & assistance technique",
    desc: "Déclarer un incident, une évolution ou demander un accompagnement.",
    to: "/support" as const,
  },
];

const ACCOMPAGNEMENT_CARDS = [
  {
    icon: Compass,
    title: "Essentiel - Prendre en main l'IA",
    desc: "Assistance après formation, guides, suivi initial et bonnes pratiques.",
    to: "/consolid3" as const,
  },
  {
    icon: FolderCog,
    title: "Performance - Faire évoluer les usages",
    desc: "Support prioritaire, optimisation des automatisations, bilan périodique.",
    to: "/consolid3" as const,
  },
  {
    icon: Layers,
    title: "Partenaire - Levier durable",
    desc: "Référent dédié, points de suivi réguliers et feuille de route IA évolutive.",
    to: "/consolid3" as const,
  },
  {
    icon: Sparkles,
    title: "Cas pratique - Lundi, 8 h 57",
    desc: "Vivez la différence entre saisie manuelle et relecture assistée par IA.",
    to: "/cas-pratique" as const,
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(null);
        setMobileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const toggle = (id: Exclude<DropdownId, null>) => {
    setMobileOpen(false);
    setOpen((cur) => (cur === id ? null : id));
  };

  return (
    <div ref={wrapRef} className={`mega-wrap ${floating ? "is-floating" : ""}`}>
      <header className="mega-bar">
        {onBrandClick ? (
          <button type="button" className="mega-brand" onClick={onBrandClick} aria-label={`${BRAND_FULL} - retour à l'arrivée`}>
            <strong>{BRAND}</strong>
            <span>IMPACT-360</span>
          </button>
        ) : (
          <Link to="/" className="mega-brand">
            <strong>{BRAND}</strong>
            <span>IMPACT-360</span>
          </Link>
        )}

        <nav className="mega-nav" aria-label="Menu principal">
          <button type="button" className={`mega-link ${open === "offres" ? "is-open" : ""}`} aria-expanded={open === "offres"} onClick={() => toggle("offres")}>
            Nos offres <ChevronDown size={14} aria-hidden="true" />
          </button>
          <button type="button" className={`mega-link ${open === "services" ? "is-open" : ""}`} aria-expanded={open === "services"} onClick={() => toggle("services")}>
            Nos services <ChevronDown size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`mega-link ${open === "accompagnement" ? "is-open" : ""}`}
            aria-expanded={open === "accompagnement"}
            onClick={() => toggle("accompagnement")}
          >
            Notre accompagnement <ChevronDown size={14} aria-hidden="true" />
          </button>
          <span className="mega-sep" aria-hidden="true" />
          <Link to="/cas-pratique" className="mega-link" activeProps={{ className: "mega-link is-active" }} onClick={() => setOpen(null)}>
            Cas pratique
          </Link>
          <Link to="/portail" className="mega-link" activeProps={{ className: "mega-link is-active" }} onClick={() => setOpen(null)}>
            Portail client <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </nav>

        <div className="mega-actions">
          <Link to="/diagnostic" className="mega-cta" onClick={() => { setOpen(null); setMobileOpen(false); }}>
            Diagnostic IA
          </Link>
          <button
            type="button"
            className={`mega-contact ${open === "contact" ? "is-open" : ""}`}
            aria-expanded={open === "contact"}
            onClick={() => {
              setMobileOpen(false);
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
          <button
            type="button"
            className={`mega-burger ${mobileOpen ? "is-open" : ""}`}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => {
              setOpen(null);
              setMobileOpen((v) => !v);
            }}
          >
            {mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="mega-drawer" role="region" aria-label="Menu mobile">
          <div className="mega-drawer__group">
            <p className="mega-panel__kicker">NOS OFFRES - Commercial</p>
            <div className="mega-drawer__links">
              {OFFRE_CARDS.map((c) => (
                <Link key={c.title} to={c.to} className="mega-drawer__item" onClick={() => setMobileOpen(false)}>
                  <strong>{c.title}</strong>
                  <span>{c.desc}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="mega-drawer__group">
            <p className="mega-panel__kicker">NOS SERVICES - Opérationnel</p>
            <div className="mega-drawer__links">
              {SERVICE_CARDS.map((c) => (
                <Link key={c.title} to={c.to} className="mega-drawer__item" onClick={() => setMobileOpen(false)}>
                  <strong>{c.title}</strong>
                  <span>{c.desc}</span>
                </Link>
              ))}
            </div>
          </div>
          <div className="mega-drawer__group">
            <p className="mega-panel__kicker">NOTRE ACCOMPAGNEMENT & RESSOURCES</p>
            <div className="mega-drawer__links">
              {ACCOMPAGNEMENT_CARDS.map((c) => (
                <Link key={c.title} to={c.to} className="mega-drawer__item" onClick={() => setMobileOpen(false)}>
                  <strong>{c.title}</strong>
                  <span>{c.desc}</span>
                </Link>
              ))}
              <Link to="/portail" className="mega-drawer__item" onClick={() => setMobileOpen(false)}>
                <strong>Portail client</strong>
                <span>Suivi KPIs, tickets et espaces déployés</span>
              </Link>
              <a href={CAL_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="mega-drawer__item" onClick={() => setMobileOpen(false)}>
                <strong>Prendre rendez-vous (30 min)</strong>
                <span>Réserver un créneau sur Cal.com</span>
              </a>
              <a href={`mailto:${AXEM_EMAIL}`} className="mega-drawer__item" onClick={() => setMobileOpen(false)}>
                <strong>{AXEM_EMAIL}</strong>
                <span>Écrire directement à l'équipe AXEM</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {open === "offres" && (
        <div className="mega-panel" role="region" aria-label="Nos offres commerciales">
          <p className="mega-panel__kicker">NOS OFFRES - Commercial</p>
          <div className="mega-grid">
            {OFFRE_CARDS.map((card) => (
              <Link key={card.title} to={card.to} className="mega-card" onClick={() => setOpen(null)}>
                <card.icon size={26} strokeWidth={1.6} aria-hidden="true" />
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {open === "services" && (
        <div className="mega-panel" role="region" aria-label="Nos services opérationnels">
          <p className="mega-panel__kicker">NOS SERVICES - Opérationnel</p>
          <div className="mega-grid">
            {SERVICE_CARDS.map((card) => (
              <Link key={card.title} to={card.to} className="mega-card" onClick={() => setOpen(null)}>
                <card.icon size={26} strokeWidth={1.6} aria-hidden="true" />
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {open === "accompagnement" && (
        <div className="mega-panel" role="region" aria-label="Notre accompagnement">
          <p className="mega-panel__kicker">NOTRE ACCOMPAGNEMENT - Relation durable</p>
          <div className="mega-grid">
            {ACCOMPAGNEMENT_CARDS.map((card) => (
              <Link key={card.title} to={card.to} className="mega-card" onClick={() => setOpen(null)}>
                <card.icon size={26} strokeWidth={1.6} aria-hidden="true" />
                <strong>{card.title}</strong>
                <span>{card.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {open === "contact" && (
        <div className="mega-panel mega-panel--compact" role="region" aria-label="Contact AXEM">
          <div className="mega-grid mega-grid--3">
            <Link to="/diagnostic" className="mega-card" onClick={() => setOpen(null)}>
              <Sparkles size={24} strokeWidth={1.6} aria-hidden="true" />
              <strong>Lancer mon diagnostic IA</strong>
              <span>Évaluez vos processus et obtenez votre synthèse PDF</span>
            </Link>
            <a href={CAL_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="mega-card" onClick={() => setOpen(null)}>
              <Calendar size={24} strokeWidth={1.6} aria-hidden="true" />
              <strong>Prendre rendez-vous (30 min)</strong>
              <span>Réserver directement un créneau avec AXEM</span>
            </a>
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
