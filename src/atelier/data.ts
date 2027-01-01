export const BRAND = "AXEM";
export const BRAND_FULL = "AXEM IMPACT -360";

export const CHAPTERS = ["Arrivée", "Atrium", "Escalier", "AXEM Impact", "Azura", "Consolid3", "Axem", "Studio", "Terrasse"] as const;

export type ProjectId = "aura" | "azura" | "consolid3" | "axem";

export type Project = {
  id: ProjectId;
  title: string;
  tagline: string;
  desc: string;
  tags: string[];
  year: string;
  role: string;
  stack: string;
  notes: { h: string; p: string }[];
};

export const PROJECTS: Record<ProjectId, Project> = {
  aura: {
    id: "aura",
    title: "AXEM IMPACT -360",
    tagline: "Une méthode pour transformer les idées en valeur concrète.",
    desc: "Analyser, eXplorer, Expérimenter, Mesurer : chaque projet est structuré pour produire un impact opérationnel mesurable.",
    tags: ["Analyser", "eXplorer", "Expérimenter", "Mesurer"],
    year: "2026",
    role: "Conseil IA, automatisation & architecture numérique",
    stack: "Audit IA · Calculateur ROI · Déploiement sur mesure",
    notes: [
      { h: "La demande", p: "Donner aux dirigeants une lecture claire de leurs opportunités d'automatisation avant tout investissement technique." },
      { h: "L'idée", p: "Analyser les tâches réelles, explorer les leviers IA pertinents, expérimenter rapidement et mesurer les gains avant/après." },
      { h: "Le savoir-faire", p: "Des outils concrets connectés au quotidien des équipes : tri d'e-mails, consolidation de reportings, CRM et facturation." },
      { h: "Note de terrain", p: "La valeur naît de la précision opérationnelle : chaque heure libérée est mesurée et suivie dans le portail client." },
    ],
  },
  azura: {
    id: "azura",
    title: "AZURA",
    tagline: "L'océan, réinventé",
    desc: "Un concept d'exploration de yacht de luxe porté par un récit d'environnement.",
    tags: ["Exploration de yacht", "Récit d'environnement", "Luxe"],
    year: "2026",
    role: "Direction artistique, eau en temps réel, réalisation",
    stack: "Three.js · GLSL sur mesure · React",
    notes: [
      { h: "La demande", p: "Faire ressentir à un acheteur quarante-six mètres de yacht, la nuit, sous une seule lune, avant toute visite de chantier naval." },
      { h: "L'idée", p: "Le navire est d'abord tracé comme une ligne de lumière sur l'eau, puis rempli par la coque et le pont, puis éclairé de l'intérieur - comme pense un architecte naval." },
      { h: "Le savoir-faire", p: "La mer tient en un seul shader : houle en couches, reflet de lune et brume d'horizon. Sous la surface, le même monde devient turquoise et lent." },
      { h: "Note de terrain", p: "Le passage sous la ligne de flottaison - retenir son souffle quand la caméra plonge - est le moment dont les visiteurs se souviennent et qu'ils racontent." },
    ],
  },
  consolid3: {
    id: "consolid3",
    title: "CONSOLID3",
    tagline: "Trois packs pour consolider et automatiser votre projet",
    desc: "AXEM Essential, Performance et Strategic : continuité opérationnelle, optimisation IA et partenariat stratégique.",
    tags: ["01 Essential · Continuité", "02 Performance · Optimisation", "03 Strategic · Gouvernance"],
    year: "2026",
    role: "Continuité, automatisation IA, gouvernance",
    stack: "Essential · Performance · Strategic",
    notes: [
      { h: "01 · AXEM ESSENTIAL - Continuité", p: "Surveillance proactive, support réactif, corrections et revue périodique pour sécuriser vos outils et workflows critiques." },
      { h: "02 · AXEM PERFORMANCE - Optimisation", p: "Tout Essential, complété par le suivi de l'adoption, les indicateurs de gains (heures libérées, erreurs évitées, ROI) et l'amélioration continue." },
      { h: "03 · AXEM STRATEGIC - Partenariat stratégique", p: "Tout Performance, enrichi par la gouvernance IA, la feuille de route trimestrielle et le comité de pilotage dédié." },
      { h: "Votre diagnostic sur mesure", p: "Répondez au diagnostic opérationnel pour calculer votre impact économique, identifier les automatisations prioritaires et obtenir votre synthèse PDF." },
    ],
  },
  axem: {
    id: "axem",
    title: "AXEM",
    tagline: "Le design au-delà de l'attendu",
    desc: "Une expérience numérique éditoriale qui explore l'espace, l'identité et le mouvement.",
    tags: ["Éditorial", "Identité", "Espace & mouvement"],
    year: "2026",
    role: "Identité, typographie spatiale, réalisation",
    stack: "React · Three.js · Système éditorial",
    notes: [
      { h: "La demande", p: "Donner à l'atelier sa propre identité - une identité qui se comporte comme une architecture plutôt que comme un logo sur une page." },
      { h: "L'idée", p: "Quatre lettres à l'échelle d'un bâtiment. On ne lit pas le nom, on le traverse ; le mot ne se révèle qu'une fois dépassé." },
      { h: "Le savoir-faire", p: "Chaque lettre est un ensemble de poutres noires avec un seul filet de lumière. La galerie est volontairement claire pour que les lettres restent des silhouettes." },
      { h: "Note de terrain", p: "L'identité se mémorise par le corps. Les visiteurs se souviennent du X sous lequel ils sont passés bien après avoir oublié la typographie." },
    ],
  },
};
