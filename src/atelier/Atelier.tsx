import "@fontsource/inter/200.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/cinzel/400.css";
import { Link } from "@tanstack/react-router";
import { CAL_BOOKING_URL, SiteHeader, SITE_LINKS } from "@/components/SiteShell";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BRAND, BRAND_FULL, CHAPTERS, PROJECTS, type ProjectId } from "./data";
import { CHAPTER_COUNT, SCENE_MARKERS, readScroll, scrollToChapter, store, type MarkerId } from "./store";

const World = lazy(() => import("./scene/World"));

const CHAPTER_TARGETS = [0, 1.04, 2.4, 3.34, 4.24, 5.6, 6.82, 7.22, 8.75] as const;

const BEATS: Record<string, [number, number]> = {
  hero: [-1, 0.32],
  atrium: [0.92, 1.76],
  stair: [1.95, 2.9],
  aura: [3.22, 3.88],
  door: [3.92, 4.08],
  azura: [4.1, 4.94],
  breath: [4.95, 5.07],
  consolid3: [5.36, 5.88],
  seam: [5.93, 6.07],
  letters: [6.22, 6.6],
  axem: [6.7, 6.96],
  studio: [7.08, 7.88],
  contact: [8.48, 9.5],
};
const FADE = 0.07;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

type MarkerContent = {
  kicker: string;
  title: string;
  text: string;
  footer?: string;
};

const MARKER_COPY: Record<MarkerId, MarkerContent> = {
  // Page 02 - Pierre suspendue (Atrium)
  "stone-1": {
    kicker: "01 - VOS USAGES",
    title: "Comment votre entreprise utilise-t-elle déjà l'IA ?",
    text: "Outils utilisés, pratiques des collaborateurs et niveau de maîtrise.",
    footer: "Recueilli dans le diagnostic.",
  },
  "stone-2": {
    kicker: "02 - VOTRE TEMPS",
    title: "Où perdez-vous le plus de temps ?",
    text: "Tâches répétitives, saisies manuelles, recherches d'infos et relances.",
    footer: "Processus à étudier.",
  },
  "stone-3": {
    kicker: "03 - VOS POINTS DE VIGILANCE",
    title: "Vos usages sont-ils suffisamment encadrés ?",
    text: "Données sensibles, règles internes, accès et validation humaine.",
    footer: "À approfondir avec AXEM.",
  },
  "stone-4": {
    kicker: "04 - VOTRE POTENTIEL",
    title: "Quelles améliorations sont envisageables ?",
    text: "Formation, automatisation et solutions IA adaptées à votre activité.",
    footer: "Pistes à valider avec AXEM.",
  },

  // Page 04 - AXEM IMPACT-360 (Île architecturale)
  "method-1": {
    kicker: "01 - LA BASE · ANALYSER",
    title: "Comprendre avant de construire.",
    text: "Étudier vos processus, outils, équipes et tâches chronophages.",
    footer: "Livrable : diagnostic & cartographie.",
  },
  "method-2": {
    kicker: "02 - LES NIVEAUX · EXPLORER",
    title: "Identifier les bonnes opportunités.",
    text: "Comparer les solutions, prioriser les cas d'usage et tracer la feuille de route.",
    footer: "Livrable : plan d'action & priorités.",
  },
  "method-3": {
    kicker: "03 - LE PILIER CENTRAL · EXPÉRIMENTER",
    title: "Construire, tester et ajuster.",
    text: "Développer des automatisations, assistants IA ou outils sur mesure.",
    footer: "Livrable : prototype testé & validé.",
  },
  "method-4": {
    kicker: "04 - LA LUMIÈRE · MESURER",
    title: "Vérifier la valeur créée.",
    text: "Observer l'usage réel, le temps libéré, les incidents et axes d'amélioration.",
    footer: "Livrable : bilan d'impact.",
  },

  // Page 05 - Yacht CAP 12 MOIS
  "yacht-1": {
    kicker: "01 - LE CAP (Superstructure)",
    title: "Définir votre cap stratégique.",
    text: "Diagnostic de maturité IA, besoins prioritaires et analyse des risques.",
  },
  "yacht-2": {
    kicker: "02 - LES MOYENS (Pont)",
    title: "Choisir les solutions adaptées.",
    text: "Formation des collaborateurs, usages responsables et référents IA.",
  },
  "yacht-3": {
    kicker: "03 - LES FONDATIONS (Coque)",
    title: "Construire des fondations fiables.",
    text: "Intégration aux outils, sécurité des données et adoption terrain.",
  },
  "yacht-4": {
    kicker: "04 - LA TRAJECTOIRE (Sillage)",
    title: "Mesurer les progrès et avancer.",
    text: "Suivi des résultats, mise à jour des règles et amélioration continue.",
  },

  // Page 06 - Consolid3 : questions directement au-dessus des 3 blocs 3D
  "pillar-1": {
    kicker: "01 - ESSENTIEL",
    title: "« Vos usages sont-ils sécurisés et maîtrisés ? »",
    text: "Prendre en main l'IA avec cadre, guides et suivi initial.",
  },
  "pillar-2": {
    kicker: "02 - PERFORMANCE",
    title: "« Quelles tâches peuvent réellement être automatisées ? »",
    text: "Optimiser les automatisations et mesurer les gains concrets.",
  },
  "pillar-3": {
    kicker: "03 - PARTENAIRE",
    title: "« Comment faire évoluer votre stratégie dans le temps ? »",
    text: "Piloter avec un référent dédié et une feuille de route évolutive.",
  },

  // Page 08 - Studio : 4 points le long de la structure verticale
  "studio-1": {
    kicker: "01 - SURVEILLER",
    title: "Les anomalies sont détectées et traitées.",
    text: "Contrôle continu des automatisations et suivi des incidents.",
  },
  "studio-2": {
    kicker: "02 - MAINTENIR",
    title: "Les solutions restent compatibles.",
    text: "Mises à jour selon l'évolution de vos logiciels, API et modèles IA.",
  },
  "studio-3": {
    kicker: "03 - ACCOMPAGNER",
    title: "Vos équipes ne sont jamais seules.",
    text: "Support, intégration des nouveaux collaborateurs et bonnes pratiques.",
  },
  "studio-4": {
    kicker: "04 - AMÉLIORER",
    title: "Les résultats orientent la suite.",
    text: "Bilans périodiques, analyse des KPIs et nouvelles optimisations.",
  },
};

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Mark = () => (
  <svg className="mark" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
    <path d="M6 34 20 6l14 28M12 24h16" />
  </svg>
);

function Beat({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <section className={`beat ${className}`} data-beat={id}>
      {children}
    </section>
  );
}

function Glass({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={`glass glass--card ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        e.currentTarget.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      }}
    >
      {children}
    </div>
  );
}

function ProjectBeat({ id, right, onOpen }: { id: ProjectId; right?: boolean; onOpen: (id: ProjectId) => void }) {
  const p = PROJECTS[id];

  if (id === "aura") {
    return (
      <Beat id="aura" className="beat--project">
        <div className="beat__panel">
          <p className="eyebrow" style={{ marginTop: 0 }}>La méthode · Faites défiler étape par étape</p>
          <h2 className="project__title project__title--md">{p.title}</h2>
          <p className="project__tag">{p.tagline}</p>
          <p className="project__desc"><strong>De l'idée au résultat. Chaque étape compte.</strong></p>
          <ul className="axem-markers" aria-label="Les quatre piliers AXEM">
            <li><span className="gold-letter">A</span>NALYSER</li>
            <li>E<span className="gold-letter">X</span>PLORER</li>
            <li><span className="gold-letter">E</span>XPÉRIMENTER</li>
            <li><span className="gold-letter">M</span>ESURER</li>
          </ul>
          <p className="method-conclusion">
            <strong>La technologie est un moyen. L'impact est l'objectif.</strong>
          </p>
          <div className="project__cta">
            <button type="button" className="btn" onClick={() => onOpen("aura")}>
              Découvrir notre méthode <Arrow />
            </button>
            <Link to="/cas-pratique" className="btn btn--ghost">
              Voir une étude de cas
            </Link>
            <Link to="/diagnostic" className="btn btn--ghost">
              Lancer mon diagnostic IA
            </Link>
          </div>
        </div>
      </Beat>
    );
  }

  if (id === "azura") {
    return (
      <Beat id="azura" className="beat--project">
        <div className="beat__panel">
          <p className="eyebrow" style={{ marginTop: 0 }}>Trajectoire IA sur 12 mois</p>
          <h2 className="project__title project__title--md">{p.title}</h2>
          <p className="project__tag">{p.tagline}</p>
          <p className="project__desc">{p.desc}</p>
          <ul className="chips">
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <ol className="cap-timeline" aria-label="Progression sur 12 mois">
            <li><strong>Mois 1 à 2 - Comprendre :</strong> Diagnostic, cartographie et priorités.</li>
            <li><strong>Mois 3 à 4 - Structurer :</strong> Charte IA, formation et cas d'usage.</li>
            <li><strong>Mois 5 à 8 - Déployer :</strong> Expérimentation et automatisations.</li>
            <li><strong>Mois 9 à 12 - Mesurer et améliorer :</strong> Bilan et feuille de route.</li>
          </ol>
          <p className="cap-note">Calendrier indicatif adapté à chaque entreprise.</p>
          <div className="project__cta">
            <button type="button" className="btn" onClick={() => onOpen("azura")}>
              Découvrir la trajectoire <Arrow />
            </button>
            <Link to="/diagnostic" className="btn btn--ghost">
              Lancer mon diagnostic IA
            </Link>
          </div>
        </div>
      </Beat>
    );
  }

  if (id === "consolid3") {
    return (
      <Beat id="consolid3" className="beat--project">
        <p className="eyebrow" style={{ marginTop: 0 }}>Accompagnement sur mesure</p>
        <h2 className="project__title project__title--md">{p.title}</h2>
        <p className="project__tag">{p.tagline}</p>
        <p className="project__desc">{p.desc}</p>
        <p className="cap-note">Survolez ou cliquez directement sur les 3 blocs 3D pour explorer chaque niveau.</p>
        <div className="project__cta">
          <Link to="/diagnostic" className="btn">
            Réaliser mon diagnostic IA <Arrow />
          </Link>
          <Link to="/consolid3" className="btn btn--ghost">
            Découvrir les accompagnements
          </Link>
          <button type="button" className="btn btn--ghost" onClick={() => onOpen("consolid3")}>
            Comparer les niveaux
          </button>
        </div>
      </Beat>
    );
  }

  // id === "axem" (Page 07 - DE L'IDÉE À L'INTÉGRATION.)
  return (
    <Beat id="axem" className={`beat--project ${right ? "beat--right" : ""}`}>
      <p className="eyebrow" style={{ marginTop: 0 }}>Déploiement opérationnel</p>
      <h2 className="project__title project__title--sm">{p.title}</h2>
      <p className="project__tag">{p.tagline}</p>
      <p className="project__desc">{p.desc}</p>
      <div className="deploy-steps">
        {[
          { n: "01", t: "Analyser", d: "Comprendre besoins, processus et contraintes." },
          { n: "02", t: "Concevoir", d: "Choisir les bons outils adaptés à l'existant." },
          { n: "03", t: "Déployer", d: "Intégrer, sécuriser et former les équipes." },
          { n: "04", t: "Valider", d: "Vérifier l'adoption et les résultats." },
        ].map((st) => (
          <div key={st.n} className="deploy-step">
            <small>{st.n}</small>
            <strong>{st.t}</strong>
            <span>{st.d}</span>
          </div>
        ))}
      </div>
      <div className="project__cta">
        <button type="button" className="btn" onClick={() => onOpen("axem")}>
          Explorer l'intégration <Arrow />
        </button>
        <Link to="/diagnostic" className="btn btn--ghost">
          Lancer mon diagnostic IA
        </Link>
      </div>
    </Beat>
  );
}

function Fallback() {
  return (
    <main className="doc">
      <p className="wordmark">{BRAND}</p>
      <h1>Bâtir aujourd'hui la croissance de demain.</h1>
      <p className="doc__lead">L'IA ne transforme pas votre entreprise. Elle transforme votre lundi matin.</p>
      <div className="result__actions">
        <Link to="/diagnostic" className="btn">Lancer le diagnostic IA</Link>
        <Link to="/cas-pratique" className="btn btn--ghost">Voir le cas pratique</Link>
      </div>
      {Object.values(PROJECTS).map((p) => (
        <article key={p.id}>
          <h2>{p.title}</h2>
          <p className="project__tag">{p.tagline}</p>
          <p>{p.desc}</p>
          {p.notes.map((n) => (
            <p key={n.h}>
              <span className="doc__h">{n.h}</span> {n.p}
            </p>
          ))}
        </article>
      ))}
    </main>
  );
}

export default function Atelier() {
  const [webgl] = useState(hasWebGL);
  const [assets, setAssets] = useState(0);
  const [ready, setReady] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [panel, setPanel] = useState<ProjectId | "index" | null>(null);
  const [ribbons, setRibbons] = useState(true);
  const overlay = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!webgl) return;
    let active = true;
    const bump = () => {
      if (active) setAssets((a) => Math.min(4, a + 1));
    };
    for (const f of ["200 1em Inter", "400 1em Inter", "400 1em Cinzel"]) document.fonts.load(f).then(bump, bump);
    readScroll();
    store.c = store.target;
    window.addEventListener("scroll", readScroll, { passive: true });
    window.addEventListener("resize", readScroll);
    let raf = 0;
    let last = -1;
    const beats = Array.from(overlay.current?.querySelectorAll<HTMLElement>("[data-beat]") ?? []);
    const pinEls = new Map<MarkerId, { card: HTMLElement; line: SVGLineElement; dot: SVGCircleElement }>();
    for (const m of SCENE_MARKERS) {
      const card = overlay.current?.querySelector<HTMLElement>(`[data-pin-card="${m.id}"]`);
      const line = overlay.current?.querySelector<SVGLineElement>(`[data-pin-line="${m.id}"]`);
      const dot = overlay.current?.querySelector<SVGCircleElement>(`[data-pin-dot="${m.id}"]`);
      if (card && line && dot) pinEls.set(m.id, { card, line, dot });
    }

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const c = store.c;
      for (const el of beats) {
        const [a, b] = BEATS[el.dataset["beat"] ?? ""] ?? [0, 0];
        const o = clamp01((c - a) / FADE) * clamp01((b - c) / FADE);
        el.style.opacity = String(o);
        el.style.setProperty("--out", String(1 - o));
        el.classList.toggle("is-on", o > 0.5);
      }

      // Positionne chaque point & flèche sur desktop (> 960px), ou affiche le bandeau mobile/tablette (<= 960px)
      const w = window.innerWidth;
      const h = window.innerHeight;
      const desktop = w > 960;
      const pinDock = overlay.current?.querySelector<HTMLElement>(".pin-cards");
      if (pinDock) pinDock.classList.toggle("is-mobile", !desktop);

      for (const spec of SCENE_MARKERS) {
        const refs = pinEls.get(spec.id);
        if (!refs) continue;
        const proj = store.markerScreen[spec.id];
        const inScrollWindow = store.c >= spec.minC && store.c <= spec.maxC;
        const showDesktop = proj.visible && panel === null && desktop;
        const showMobile = !desktop && panel === null && inScrollWindow;

        refs.card.classList.toggle("is-on", showDesktop || showMobile);
        refs.line.style.opacity = showDesktop ? "1" : "0";
        refs.dot.style.opacity = showDesktop ? "1" : "0";

        const isPillar = spec.id.startsWith("pillar-");
        if (isPillar) {
          const idx = Number(spec.id.split("-")[1]) - 1;
          refs.card.classList.toggle("is-selected", idx === store.activePillar);
        }

        if (!desktop) {
          refs.card.style.transform = "";
          continue;
        }
        if (!showDesktop) continue;

        const cw = w >= 1800 ? 310 : 268;
        const ch = 96;
        const tx = clamp(proj.x + spec.dx - cw / 2, 24, w - cw - 68);
        const ty = clamp(proj.y + spec.dy - ch / 2, 92, h - ch - 36);
        refs.card.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;

        // Point d'attache de la ligne sur le bord le plus proche de la carte
        const ax = proj.x < tx ? tx : proj.x > tx + cw ? tx + cw : tx + cw / 2;
        const ay = proj.y < ty ? ty : proj.y > ty + ch ? ty + ch : ty + ch / 2;

        refs.dot.setAttribute("cx", proj.x.toFixed(1));
        refs.dot.setAttribute("cy", proj.y.toFixed(1));
        refs.line.setAttribute("x1", proj.x.toFixed(1));
        refs.line.setAttribute("y1", proj.y.toFixed(1));
        refs.line.setAttribute("x2", ax.toFixed(1));
        refs.line.setAttribute("y2", ay.toFixed(1));
      }

      const n = Math.round(c);
      const d = n >= 4 && n <= 8 ? Math.abs(c - n) : 1;
      if (veil.current) veil.current.style.opacity = String(1 - clamp01((d - 0.015) / 0.05));
      if (bar.current) bar.current.style.transform = `scaleX(${clamp01(c / CHAPTER_COUNT)})`;
      const ch = Math.min(CHAPTER_COUNT - 1, Math.floor(c + 0.06));
      if (ch !== last) setChapter((last = ch));
    };
    tick();
    const fallbackTimer = window.setTimeout(() => {
      if (active) {
        setAssets(4);
        setReady(true);
      }
    }, 900);
    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
    };
  }, [webgl, panel]);

  useEffect(() => {
    document.documentElement.classList.toggle("is-locked", panel !== null);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [panel]);

  const onReady = useCallback(() => {
    setAssets((a) => Math.min(4, a + 1));
    setReady(true);
  }, []);
  const go = (c: number) => {
    setPanel(null);
    document.documentElement.classList.remove("is-locked");
    scrollToChapter(c);
  };

  if (!webgl) return <Fallback />;
  const proj = panel && panel !== "index" ? PROJECTS[panel] : null;
  const hero = ["Bâtir aujourd'hui", "la croissance de demain."];

  return (
    <div className={ready ? "atelier is-ready" : "atelier"} data-scene-ready={ready ? "" : undefined}>
      <Suspense fallback={null}>
        <World onReady={onReady} />
      </Suspense>
      <div className="track" style={{ height: `calc(${CHAPTER_COUNT + 1} * 100svh)` }} />
      <div ref={veil} className="veil" />

      <div ref={overlay} className="overlay">
        <SiteHeader floating onBrandClick={() => go(0)} onContactClick={() => go(8.9)} />

        {/* Calque SVG + étiquettes ancrées directement sur les coordonnées 3D de la pierre, du yacht, de l'architecture et des piliers */}
        <svg className="pin-svg" aria-hidden="true">
          {SCENE_MARKERS.map((m) => (
            <g key={m.id}>
              <line data-pin-line={m.id} className="pin-line" x1="0" y1="0" x2="0" y2="0" style={{ opacity: 0 }} />
              <circle data-pin-dot={m.id} className="pin-dot" cx="0" cy="0" r="4.5" style={{ opacity: 0 }} />
            </g>
          ))}
        </svg>
        <div className="pin-cards" aria-hidden="true">
          {SCENE_MARKERS.map((m) => {
            const copy = MARKER_COPY[m.id];
            return (
              <div key={m.id} data-pin-card={m.id} className="pin-card">
                <small>{copy.kicker}</small>
                <strong>{copy.title}</strong>
                <p>{copy.text}</p>
                {copy.footer && <em>{copy.footer}</em>}
              </div>
            );
          })}
        </div>

        <nav className="glass rail" aria-label="Chapitres">
          {CHAPTERS.map((name, i) => (
            <button key={name} className={i === chapter ? "is-active" : ""} onClick={() => go(CHAPTER_TARGETS[i] ?? 0)} aria-label={`${name}, chapitre ${i + 1}`} aria-current={i === chapter ? "step" : undefined}>
              {String(i + 1).padStart(2, "0")}
            </button>
          ))}
        </nav>

        {/* PAGE 01 */}
        <Beat id="hero" className="hero">
          <div className="hero__scrim" />
          <h1 className="hero__title" aria-label="Bâtir aujourd'hui la croissance de demain.">
            {hero.map((line, li) => (
              <span key={line} className={`hero__line hero__line--${li}`} aria-hidden="true">
                {line.split("").map((ch, i) => (
                  <span key={i} className="hero__mask">
                    <span className={`hero__char ${li === 1 && i < 2 ? "is-bronze" : ""}`} style={{ "--i": li * 6 + i } as CSSProperties}>
                      {ch === " " ? "\u00a0" : ch}
                    </span>
                  </span>
                ))}
              </span>
            ))}
          </h1>
          <p className="hero__sub">L'IA ne transforme pas votre entreprise. Elle transforme votre lundi matin.</p>
          <div className="hero__cta">
            <button className="btn" onClick={() => scrollToChapter(1.25, true)}>
              Découvrir la vision <Arrow />
            </button>
            <Link to="/diagnostic" className="btn btn--ghost">
              Lancer le diagnostic IA <Arrow />
            </Link>
          </div>
          <div className="hero__scroll" aria-hidden="true">
            <span className="hero__scroll-line" />
          </div>
        </Beat>

        {/* PAGE 02 - ATRIUM (les 4 points blancs s'affichent directement sur la pierre suspendue) */}
        <Beat id="atrium" className="beat--note">
          <div className="beat__panel">
            <h2>
              L'IA ne doit pas être une promesse.
              <br />
              Elle doit produire des résultats.
            </h2>
            <p style={{ maxWidth: "none" }}>
              AXEM IMPACT-360 vous accompagne pour analyser vos processus, expérimenter les bonnes solutions, mesurer les résultats et faire évoluer votre entreprise durablement.
            </p>
            <div className="project__cta">
              <Link to="/diagnostic" className="btn">
                Lancer le diagnostic <Arrow />
              </Link>
            </div>
          </div>
        </Beat>

        {/* PAGE 03 - ESCALIER */}
        <Beat id="stair" className="beat--note">
          <h2>
            Quarante marches,
            <br />
            vers la clarté opérationnelle.
          </h2>
        </Beat>

        {/* PAGE 04 - AXEM IMPACT-360 */}
        <ProjectBeat id="aura" onOpen={setPanel} />

        <Beat id="door" className="beat--line">
          <h2>Chaque transformation commence par une direction.</h2>
        </Beat>

        {/* PAGE 05 - CAP 12 MOIS (les 4 points blancs sont ancrés directement sur le yacht au scroll) */}
        <ProjectBeat id="azura" onOpen={setPanel} />

        <Beat id="breath" className="beat--line">
          <h2>Structurer avant d'accélérer.</h2>
        </Beat>

        {/* PAGE 06 - CONSOLID3 (sans 3 blocs dupliqués : les infos sont directement sur les 3 piliers 3D) */}
        <ProjectBeat id="consolid3" onOpen={setPanel} />

        <Beat id="seam" className="beat--line">
          <h2>Un trait de lumière.</h2>
        </Beat>

        <Beat id="letters" className="beat--note">
          <h2>
            Quatre étapes,
            <br />
            pour passer à l'action.
          </h2>
        </Beat>

        {/* PAGE 07 - DE L'IDÉE À L'INTÉGRATION */}
        <ProjectBeat id="axem" right onOpen={setPanel} />

        {/* PAGE 08 - L'IA ÉVOLUE. VOTRE ENTREPRISE AUSSI. */}
        <Beat id="studio" className="beat--card beat--right">
          <Glass className="studio-card">
            <p className="eyebrow" style={{ marginTop: 0 }}>Accompagnement dans la durée</p>
            <h2>L'IA évolue. Votre entreprise aussi.</h2>
            <p>
              Nous ne nous arrêtons pas à l'installation. Nous assurons le suivi, l'évolution et l'amélioration des solutions déployées pour qu'elles restent utiles et fiables.
            </p>
            <p className="gold-title">Votre IA mérite un suivi, pas seulement une installation.</p>
            <ul className="studio-bullets">
              <li>Point de suivi mensuel et surveillance des automatisations.</li>
              <li>Gestion des incidents et mises à jour selon périmètre contractuel.</li>
              <li>Revue trimestrielle des résultats et charte IA actualisée.</li>
            </ul>
            <div className="project__cta">
              <Link to="/consolid3" className="btn">
                Voir les formules <Arrow />
              </Link>
              <button
                className="link"
                onClick={() => {
                  store.ribbons = !ribbons;
                  setRibbons(!ribbons);
                }}
              >
                {ribbons ? "|| Mettre la structure en pause" : "> Relancer la structure"}
              </button>
            </div>
          </Glass>
        </Beat>

        {/* PAGE 09 - PASSAGE À L'ACTION */}
        <Beat id="contact" className="beat--card">
          <Glass>
            <p className="eyebrow" style={{ marginTop: 0 }}>Passage à l'action</p>
            <h2 className="contact__title">Et si votre prochain gain de temps commençait aujourd'hui ?</h2>
            <p>
              Identifiez les opportunités d'IA et d'automatisation dans votre entreprise grâce à un diagnostic de 2 minutes.
            </p>
            <p>
              Pas besoin de maîtriser l'IA pour savoir où elle peut vous aider. Décrivez votre organisation, vos outils et vos difficultés.
            </p>
            <div className="contact__grid">
              <Link to="/diagnostic">
                Lancer mon diagnostic IA <span aria-hidden="true">-&gt;</span>
              </Link>
              <a href={CAL_BOOKING_URL} target="_blank" rel="noreferrer">
                Prendre RDV (30 min) <span aria-hidden="true">-&gt;</span>
              </a>
              <Link to="/cas-pratique">
                Cas pratique : Lundi 8 h 57 <span aria-hidden="true">-&gt;</span>
              </Link>
              <Link to="/portail">
                Portail client <span aria-hidden="true">-&gt;</span>
              </Link>
            </div>
            <button className="btn" onClick={() => go(0)}>
              Refaire la visite
            </button>
          </Glass>
        </Beat>

        <div className="progress">
          <div ref={bar} className="progress__bar" />
        </div>
      </div>

      <div className={`scrim ${panel ? "is-open" : ""}`} onClick={() => setPanel(null)} />
      <aside className={`panel panel--side ${panel ? "is-open" : ""}`} aria-hidden={!panel} role="dialog" aria-label={proj ? `${proj.title} - dossier` : "Index"}>
        <button className="panel__close" onClick={() => setPanel(null)}>
          Fermer x
        </button>
        {proj && (
          <div className="panel__body" key={proj.id}>
            <p className="eyebrow">Dossier AXEM - {proj.year}</p>
            <h2 className="project__title project__title--md">{proj.title}</h2>
            <p className="project__tag">{proj.tagline}</p>
            <dl className="panel__meta">
              <div>
                <dt>Périmètre</dt>
                <dd>{proj.role}</dd>
              </div>
              <div>
                <dt>Architecture</dt>
                <dd>{proj.stack}</dd>
              </div>
            </dl>
            {proj.notes.map((n) => (
              <section key={n.h}>
                <h3>{n.h}</h3>
                <p>{n.p}</p>
              </section>
            ))}
            <div className="project__cta">
              <Link to="/diagnostic" className="btn">
                Lancer mon diagnostic IA <Arrow />
              </Link>
              <Link to="/consolid3" className="btn btn--ghost">
                Voir les formules
              </Link>
            </div>
          </div>
        )}
        {panel === "index" && (
          <div className="panel__body">
            <p className="eyebrow">{BRAND_FULL}</p>
            <h2 className="panel__h">Index</h2>
            <ol className="index">
              {CHAPTERS.map((name, i) => (
                <li key={name}>
                  <button onClick={() => go(i === 0 ? 0 : i + 0.5)}>
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    {name}
                  </button>
                </li>
              ))}
            </ol>
            <div className="index-links">
              {SITE_LINKS.map((l) => (
                <Link key={l.to} to={l.to}>
                  {l.label} -&gt;
                </Link>
              ))}
            </div>
          </div>
        )}
      </aside>

      <div className={`loader ${ready ? "is-done" : ""}`} role="status" aria-hidden={ready}>
        <Mark />
        <p>{BRAND_FULL} - De l'idée à l'impact mesurable</p>
        <div className="loader__track">
          <div className="loader__bar" style={{ transform: `scaleX(${assets / 4})` }} />
        </div>
        <p className="loader__count">
          {String(assets).padStart(2, "0")} / 04 assets
        </p>
      </div>
    </div>
  );
}
