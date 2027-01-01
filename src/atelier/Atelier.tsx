import "@fontsource/inter/200.css";
import "@fontsource/inter/300.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/cinzel/400.css";
import { Link } from "@tanstack/react-router";
import { CAL_BOOKING_URL, SiteHeader, SITE_LINKS } from "@/components/SiteShell";
import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BRAND, BRAND_FULL, CHAPTERS, PROJECTS, type ProjectId } from "./data";
import { CHAPTER_COUNT, readScroll, scrollToChapter, store } from "./store";

const World = lazy(() => import("./scene/World"));

const CHAPTER_TARGETS = [0, 1.25, 2.4, 3.55, 4.3, 5.65, 6.82, 7.5, 8.75] as const;

const BEATS: Record<string, [number, number]> = {
  hero: [-1, 0.32],
  atrium: [0.95, 1.68],
  stair: [1.95, 2.9],
  aura: [3.26, 3.8],
  door: [3.92, 4.08],
  azura: [4.1, 4.62],
  breath: [4.93, 5.07],
  consolid3: [5.4, 5.84],
  seam: [5.93, 6.07],
  letters: [6.22, 6.6],
  axem: [6.7, 6.96],
  studio: [7.22, 7.86],
  contact: [8.48, 9.5],
};
const FADE = 0.07;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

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

const CONSOLID3_INTERACTIVE = [
  {
    id: "essentiel",
    num: "01",
    name: "ESSENTIEL",
    role: "Structurer et sécuriser",
    question: "Vos usages sont-ils sécurisés et maîtrisés ?",
    bullets: ["Évaluer les usages de l'IA.", "Identifier les risques.", "Définir les règles internes.", "Former les équipes aux bons usages."],
  },
  {
    id: "performance",
    num: "02",
    name: "PERFORMANCE",
    role: "Automatiser et optimiser",
    question: "Quelles tâches peuvent réellement être automatisées ?",
    bullets: ["Identifier les tâches répétitives.", "Construire des automatisations.", "Intégrer les outils aux processus.", "Mesurer les gains réellement obtenus."],
  },
  {
    id: "partenaire",
    num: "03",
    name: "PARTENAIRE",
    role: "Piloter et faire évoluer",
    question: "Comment faire évoluer votre stratégie dans le temps ?",
    bullets: ["Définir une feuille de route IA.", "Mettre en place une gouvernance.", "Suivre les indicateurs.", "Organiser l'amélioration continue."],
  },
] as const;

function ProjectBeat({
  id,
  right,
  onOpen,
}: {
  id: ProjectId;
  right?: boolean;
  onOpen: (id: ProjectId) => void;
}) {
  const p = PROJECTS[id];
  const [selectedConsolid3, setSelectedConsolid3] = useState<string>("performance");

  if (id === "aura") {
    return (
      <Beat id="aura" className="beat--wide beat--method">
        <div className="beat__col">
          <p className="eyebrow" style={{ marginTop: 0 }}>La méthode</p>
          <h2 className="project__title project__title--md">{p.title}</h2>
          <p className="project__tag">{p.tagline}</p>
          <p className="project__desc"><strong>De l'idée au résultat. Chaque étape compte.</strong></p>
          <p className="project__desc">{p.desc}</p>
          <ul className="axem-markers" aria-label="Les quatre piliers AXEM">
            <li><span className="gold-letter">A</span>NALYSER</li>
            <li>E<span className="gold-letter">X</span>PLORER</li>
            <li><span className="gold-letter">E</span>XPÉRIMENTER</li>
            <li><span className="gold-letter">M</span>ESURER</li>
          </ul>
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
          <p className="method-conclusion">
            <span>Chaque étape rapproche votre entreprise d'un impact concret.</span>
            <strong>La technologie est un moyen. L'impact est l'objectif.</strong>
          </p>
        </div>

        <div className="annot-layer annot-layer--method" aria-label="Annotations architecturales AXEM IMPACT-360">
          <div className="annot-card annot-card--s1">
            <span className="annot-line" aria-hidden="true" />
            <span className="annot-dot" aria-hidden="true" />
            <small>01 - LA BASE · ANALYSER</small>
            <strong>Comprendre avant de construire.</strong>
            <p>Étudier vos processus, vos outils, vos équipes et les tâches qui ralentissent votre activité.</p>
            <em>Livrable : diagnostic et cartographie des besoins.</em>
          </div>
          <div className="annot-card annot-card--s2">
            <span className="annot-line" aria-hidden="true" />
            <span className="annot-dot" aria-hidden="true" />
            <small>02 - LES NIVEAUX · EXPLORER</small>
            <strong>Identifier les bonnes opportunités.</strong>
            <p>Comparer les solutions, prioriser les cas d'usage et définir une feuille de route adaptée à votre entreprise.</p>
            <em>Livrable : plan d'action et priorités.</em>
          </div>
          <div className="annot-card annot-card--s3">
            <span className="annot-line" aria-hidden="true" />
            <span className="annot-dot" aria-hidden="true" />
            <small>03 - LE PILIER CENTRAL · EXPÉRIMENTER</small>
            <strong>Construire, tester et ajuster.</strong>
            <p>Développer des automatisations, des assistants IA ou des outils sur mesure sur des situations réelles.</p>
            <em>Livrable : prototype testé et solution validée.</em>
          </div>
          <div className="annot-card annot-card--s4">
            <span className="annot-line" aria-hidden="true" />
            <span className="annot-dot" aria-hidden="true" />
            <small>04 - LA LUMIÈRE · MESURER</small>
            <strong>Vérifier la valeur créée.</strong>
            <p>Observer l'utilisation, le temps mobilisé, les incidents, les gains constatés et les axes d'amélioration.</p>
            <em>Livrable : bilan d'impact et recommandations.</em>
          </div>
        </div>
      </Beat>
    );
  }

  if (id === "azura") {
    return (
      <Beat id="azura" className="beat--wide beat--cap">
        <div className="beat__col beat__col--left">
          <p className="eyebrow" style={{ marginTop: 0 }}>Trajectoire IA</p>
          <h2 className="project__title project__title--md">{p.title}</h2>
          <p className="project__tag">{p.tagline}</p>
          <p className="project__desc">{p.desc}</p>
          <ul className="chips">
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <ol className="cap-timeline" aria-label="Progression sur 12 mois">
            <li><strong>Mois 1 à 2 - Comprendre :</strong> Diagnostic, cartographie des usages et priorités.</li>
            <li><strong>Mois 3 à 4 - Structurer :</strong> Charte IA, règles internes, formation et cas d'usage.</li>
            <li><strong>Mois 5 à 8 - Déployer :</strong> Expérimentation, automatisations et intégration.</li>
            <li><strong>Mois 9 à 12 - Mesurer et améliorer :</strong> Bilan, indicateurs et feuille de route.</li>
          </ol>
          <p className="cap-note">Calendrier indicatif, adapté au rythme et aux contraintes de chaque entreprise.</p>
          <div className="project__cta">
            <button type="button" className="btn" onClick={() => onOpen("azura")}>
              Découvrir la trajectoire <Arrow />
            </button>
            <Link to="/diagnostic" className="btn btn--ghost">
              Lancer mon diagnostic IA
            </Link>
          </div>
        </div>

        <div className="annot-layer annot-layer--yacht" aria-label="Repères sur le yacht CAP 12 MOIS">
          <div className="annot-card annot-card--s1">
            <span className="annot-line" aria-hidden="true" />
            <span className="annot-dot" aria-hidden="true" />
            <small>01 - LE CAP · Définir le cap stratégique</small>
            <strong>Diagnostic de maturité IA & besoins prioritaires</strong>
            <p>Définir les objectifs et analyser les usages et les risques avant de choisir une technologie.</p>
          </div>
          <div className="annot-card annot-card--s2">
            <span className="annot-line" aria-hidden="true" />
            <span className="annot-dot" aria-hidden="true" />
            <small>02 - LES MOYENS · Préparer l'équipage</small>
            <strong>Choisir les solutions adaptées & former</strong>
            <p>Sensibiliser aux usages responsables, former les collaborateurs et désigner des référents IA.</p>
          </div>
          <div className="annot-card annot-card--s3">
            <span className="annot-line" aria-hidden="true" />
            <span className="annot-dot" aria-hidden="true" />
            <small>03 - LES FONDATIONS · Mettre en mouvement</small>
            <strong>Construire des fondations fiables</strong>
            <p>Connecter les outils existants, sécuriser les données et accompagner l'adoption sur le terrain.</p>
          </div>
          <div className="annot-card annot-card--s4">
            <span className="annot-line" aria-hidden="true" />
            <span className="annot-dot" aria-hidden="true" />
            <small>04 - LA TRAJECTOIRE · Garder le cap</small>
            <strong>Mesurer les progrès et ajuster</strong>
            <p>Suivre les résultats réels, actualiser les règles et piloter l'amélioration continue.</p>
          </div>
        </div>
      </Beat>
    );
  }

  if (id === "consolid3") {
    return (
      <Beat id="consolid3" className="beat--wide beat--consolid3">
        <div className="beat__col">
          <p className="eyebrow" style={{ marginTop: 0 }}>Accompagnement sur mesure</p>
          <h2 className="project__title project__title--md">{p.title}</h2>
          <p className="project__tag">{p.tagline}</p>
          <p className="project__desc">{p.desc}</p>
          <div className="consolid-interactive" role="tablist" aria-label="Les trois niveaux Consolid3">
            {CONSOLID3_INTERACTIVE.map((blk) => {
              const active = selectedConsolid3 === blk.id;
              return (
                <button
                  key={blk.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`consolid-pill ${active ? "is-on" : ""}`}
                  onMouseEnter={() => setSelectedConsolid3(blk.id)}
                  onClick={() => setSelectedConsolid3(blk.id)}
                >
                  <small>{blk.num} - {blk.name}</small>
                  <strong>{blk.role}</strong>
                  <span>« {blk.question} »</span>
                  {active && (
                    <ul>
                      {blk.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </button>
              );
            })}
          </div>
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
          { n: "01", t: "Analyser", d: "Comprendre les besoins, processus, contraintes et objectifs de l'entreprise." },
          { n: "02", t: "Concevoir", d: "Choisir les bons outils et construire une solution adaptée à l'existant." },
          { n: "03", t: "Déployer", d: "Intégrer, tester, sécuriser et former les collaborateurs." },
          { n: "04", t: "Valider", d: "Vérifier l'adoption, les performances et les résultats avant généralisation." },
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
      <p className="doc__lead">L'IA ne transforme pas votre entreprise. Elle transforme votre mardi matin.</p>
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
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const c = store.c;
      for (const el of beats) {
        const [a, b] = BEATS[el.dataset["beat"] ?? ""] ?? [0, 0];
        const o = clamp01((c - a) / FADE) * clamp01((b - c) / FADE);
        const p = clamp01((c - a) / Math.max(0.01, b - a));
        el.style.opacity = String(o);
        el.style.setProperty("--out", String(1 - o));
        el.style.setProperty("--p", String(p));
        el.classList.toggle("is-on", o > 0.5);
        // Révélation progressive sans re-render React
        el.classList.toggle("s1", p >= 0.04);
        el.classList.toggle("s2", p >= 0.22);
        el.classList.toggle("s3", p >= 0.42);
        el.classList.toggle("s4", p >= 0.62);
      }
      const n = Math.round(c);
      const d = n >= 4 && n <= 8 ? Math.abs(c - n) : 1;
      if (veil.current) veil.current.style.opacity = String(1 - clamp01((d - 0.015) / 0.05));
      if (bar.current) bar.current.style.transform = `scaleX(${clamp01(c / CHAPTER_COUNT)})`;
      const ch = Math.min(CHAPTER_COUNT - 1, Math.floor(c + 0.06));
      if (ch !== last) setChapter((last = ch));
    };
    tick();
    return () => {
      active = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", readScroll);
      window.removeEventListener("resize", readScroll);
    };
  }, [webgl]);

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
          <p className="hero__sub">L'IA ne transforme pas votre entreprise. Elle transforme votre mardi matin.</p>
          <div className="hero__cta">
            <button className="btn" onClick={() => scrollToChapter(1, true)}>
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

        {/* PAGE 02 - ATRIUM + 4 ANNOTATIONS SUR LA PIERRE */}
        <Beat id="atrium" className="beat--wide beat--atrium">
          <div className="beat__col">
            <h2>
              Une seule pierre
              <br />
              suspendue dans la lumière.
            </h2>
            <p>Chaque transformation commence par une observation précise de vos usages, de votre temps et de vos priorités.</p>
            <Link to="/diagnostic" className="btn">
              Lancer le diagnostic <Arrow />
            </Link>
          </div>
          <div className="annot-layer annot-layer--stone" aria-label="Les quatre repères sur la pierre">
            <div className="annot-card annot-card--s1">
              <span className="annot-line" aria-hidden="true" />
              <span className="annot-dot" aria-hidden="true" />
              <small>01 - VOS USAGES</small>
              <strong>Comment votre entreprise utilise-t-elle déjà l'IA ?</strong>
              <p>Outils utilisés, pratiques des collaborateurs et niveau de maîtrise.</p>
              <em>Information recueillie dans le diagnostic.</em>
            </div>
            <div className="annot-card annot-card--s2">
              <span className="annot-line" aria-hidden="true" />
              <span className="annot-dot" aria-hidden="true" />
              <small>02 - VOTRE TEMPS</small>
              <strong>Où perdez-vous le plus de temps ?</strong>
              <p>Tâches répétitives, saisies manuelles, recherches d'informations et relances.</p>
              <em>Identification des processus à étudier.</em>
            </div>
            <div className="annot-card annot-card--s3">
              <span className="annot-line" aria-hidden="true" />
              <span className="annot-dot" aria-hidden="true" />
              <small>03 - VOS POINTS DE VIGILANCE</small>
              <strong>Vos usages sont-ils suffisamment encadrés ?</strong>
              <p>Données sensibles, règles internes, accès et validation humaine.</p>
              <em>Points à approfondir avec AXEM.</em>
            </div>
            <div className="annot-card annot-card--s4">
              <span className="annot-line" aria-hidden="true" />
              <span className="annot-dot" aria-hidden="true" />
              <small>04 - VOTRE POTENTIEL</small>
              <strong>Quelles améliorations sont envisageables ?</strong>
              <p>Formation, automatisation et solutions IA adaptées à votre activité.</p>
              <em>Premières pistes à valider avec AXEM.</em>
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

        {/* PAGE 05 - CAP 12 MOIS */}
        <ProjectBeat id="azura" right onOpen={setPanel} />

        <Beat id="breath" className="beat--line">
          <h2>Structurer avant d'accélérer.</h2>
        </Beat>

        {/* PAGE 06 - CONSOLID3 */}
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
        <Beat id="studio" className="beat--wide beat--studio">
          <div className="annot-layer annot-layer--cycle" aria-label="Cycle d'amélioration continue AXEM">
            <div className="annot-card annot-card--s1">
              <span className="annot-line" aria-hidden="true" />
              <span className="annot-dot" aria-hidden="true" />
              <small>01 - SURVEILLER</small>
              <strong>Les anomalies sont détectées et traitées.</strong>
              <p>Contrôler le fonctionnement des automatisations, détecter les erreurs et suivre les incidents.</p>
            </div>
            <div className="annot-card annot-card--s2">
              <span className="annot-line" aria-hidden="true" />
              <span className="annot-dot" aria-hidden="true" />
              <small>02 - MAINTENIR ET METTRE À JOUR</small>
              <strong>Les solutions restent compatibles avec votre environnement.</strong>
              <p>Adapter les flux lorsque vos logiciels, API, modèles IA ou processus évoluent.</p>
            </div>
            <div className="annot-card annot-card--s3">
              <span className="annot-line" aria-hidden="true" />
              <span className="annot-dot" aria-hidden="true" />
              <small>03 - ACCOMPAGNER LES ÉQUIPES</small>
              <strong>Vos collaborateurs ne sont jamais laissés seuls face aux outils.</strong>
              <p>Répondre aux questions, former les nouveaux arrivants et actualiser les bonnes pratiques.</p>
            </div>
            <div className="annot-card annot-card--s4">
              <span className="annot-line" aria-hidden="true" />
              <span className="annot-dot" aria-hidden="true" />
              <small>04 - MESURER ET AMÉLIORER</small>
              <strong>Les résultats sont analysés et les prochaines actions définies.</strong>
              <p>Faire des bilans, analyser les indicateurs et identifier les prochaines optimisations.</p>
            </div>
          </div>

          <Glass className="studio-card">
            <p className="eyebrow" style={{ marginTop: 0 }}>Accompagnement dans la durée</p>
            <h2>L'IA évolue. Votre entreprise aussi.</h2>
            <p>
              Nous ne nous arrêtons pas à l'installation. Nous assurons le suivi, l'évolution et l'amélioration des solutions déployées pour qu'elles restent utiles, fiables et adaptées à votre activité.
            </p>
            <p className="gold-title">Votre IA mérite un suivi, pas seulement une installation.</p>
            <ul className="studio-bullets">
              <li>Point de suivi mensuel et surveillance des automatisations installées.</li>
              <li>Gestion des incidents et mises à jour selon le périmètre contractuel.</li>
              <li>Revue trimestrielle des résultats et actualisation des règles IA.</li>
              <li>Recommandations continues d'amélioration.</li>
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
              Pas besoin de maîtriser l'IA pour savoir où elle peut vous aider. Décrivez votre organisation, vos outils et vos difficultés. AXEM vous aide à identifier les premières pistes d'amélioration.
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
