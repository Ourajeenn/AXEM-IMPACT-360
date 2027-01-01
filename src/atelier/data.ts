export const BRAND = "AXEM";
export const BRAND_FULL = "AXEM IMPACT-360";

export const CHAPTERS = [
  "Arrivée",
  "Atrium",
  "Escalier",
  "AXEM IMPACT-360",
  "Cap 12 mois",
  "Consolid3",
  "Intégration",
  "Suivi IA",
  "Action",
] as const;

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
    title: "AXEM IMPACT-360",
    tagline: "Une méthode pour transformer les idées en valeur concrète.",
    desc: "Nous ne déployons pas l'intelligence artificielle au hasard. Nous analysons votre fonctionnement, identifions les opportunités, expérimentons les solutions et mesurons leur impact sur votre activité.",
    tags: ["ANALYSER", "EXPLORER", "EXPÉRIMENTER", "MESURER"],
    year: "2026",
    role: "Conseil IA, automatisation & architecture numérique",
    stack: "Audit IA · Calculateur ROI · Déploiement sur mesure",
    notes: [
      { h: "01 - LA BASE : Analyser", p: "Comprendre avant de construire. Étudier vos processus, vos outils, vos équipes et les tâches qui ralentissent votre activité. Livrable : diagnostic et cartographie des besoins." },
      { h: "02 - LES NIVEAUX : Explorer", p: "Identifier les bonnes opportunités. Comparer les solutions, prioriser les cas d'usage et définir une feuille de route adaptée à votre entreprise. Livrable : plan d'action et priorités." },
      { h: "03 - LE PILIER CENTRAL : Expérimenter", p: "Construire, tester et ajuster. Développer des automatisations, des assistants IA ou des outils sur mesure sur des situations réelles. Livrable : prototype testé et solution validée." },
      { h: "04 - LA LUMIÈRE : Mesurer", p: "Vérifier la valeur créée. Observer l'utilisation, le temps mobilisé, les incidents, les gains constatés et les axes d'amélioration. Livrable : bilan d'impact et recommandations." },
    ],
  },
  azura: {
    id: "azura",
    title: "CAP 12 MOIS",
    tagline: "Votre transformation IA, étape après étape.",
    desc: "De la première analyse au déploiement, AXEM construit avec vous une trajectoire adaptée à votre entreprise : des usages encadrés, des équipes formées, des processus optimisés et des résultats mesurables.",
    tags: ["Diagnostic", "Formation", "Automatisation", "Pilotage"],
    year: "2026",
    role: "Feuille de route IA sur 12 mois",
    stack: "Cap stratégique · Moyens · Fondations · Mesure",
    notes: [
      { h: "Mois 1 à 2 : Comprendre", p: "Diagnostic de maturité IA, cartographie des usages, identification des risques et des besoins prioritaires. Calendrier indicatif adapté à chaque entreprise." },
      { h: "Mois 3 à 4 : Structurer", p: "Définition des règles internes et de la charte IA, formation des collaborateurs, sensibilisation aux usages responsables et sélection des premiers cas d'usage." },
      { h: "Mois 5 à 8 : Déployer", p: "Expérimentation, automatisations ciblées, interconnexion avec vos outils existants et accompagnement opérationnel des équipes." },
      { h: "Mois 9 à 12 : Mesurer et améliorer", p: "Suivi des résultats réels, bilan trimestriel des indicateurs, ajustements techniques et feuille de route pour l'année suivante." },
    ],
  },
  consolid3: {
    id: "consolid3",
    title: "CONSOLID3",
    tagline: "Trois niveaux pour faire de l'IA un véritable levier de performance.",
    desc: "De la sécurisation de vos usages à l'automatisation de vos processus, jusqu'au pilotage de votre stratégie IA, AXEM construit un accompagnement adapté à la maturité de votre entreprise.",
    tags: ["01 Essentiel", "02 Performance", "03 Partenaire"],
    year: "2026",
    role: "Formules d'accompagnement AXEM",
    stack: "Essentiel · Performance · Partenaire",
    notes: [
      { h: "Formule 01 - ESSENTIEL", p: "Prendre en main l'IA : assistance après formation, guides et tutoriels, réponses aux questions d'utilisation, suivi initial des usages et recommandations de bonnes pratiques." },
      { h: "Formule 02 - PERFORMANCE", p: "Faire évoluer les usages : tout Essentiel, support technique prioritaire, optimisation des automatisations, suivi des agents IA, bilan périodique et formation complémentaire." },
      { h: "Formule 03 - PARTENAIRE", p: "Faire de l'IA un levier durable : tout Performance, référent dédié selon le périmètre contractuel, points de suivi réguliers, évolutions, accompagnement et feuille de route IA évolutive." },
      { h: "Évaluer votre niveau", p: "Lancez votre diagnostic IA pour estimer le temps mobilisé, vérifier la faisabilité de chaque processus et identifier la formule adaptée." },
    ],
  },
  axem: {
    id: "axem",
    title: "DE L'IDÉE À L'INTÉGRATION.",
    tagline: "Une solution IA n'a de valeur que lorsqu'elle fonctionne dans vos processus et qu'elle est adoptée par vos équipes.",
    desc: "AXEM vous accompagne à chaque étape : analyse de vos besoins, conception de la solution, intégration dans votre environnement de travail, formation des collaborateurs et validation des résultats.",
    tags: ["01 Analyser", "02 Concevoir", "03 Déployer", "04 Valider"],
    year: "2026",
    role: "Intégration opérationnelle & adoption",
    stack: "Workflows · API · Assistants métier · Formation",
    notes: [
      { h: "01 - Analyser", p: "Comprendre les besoins, les processus, les contraintes et les objectifs de l'entreprise avant tout choix d'outil." },
      { h: "02 - Concevoir", p: "Choisir les bons outils et construire une solution adaptée à votre environnement logiciel existant." },
      { h: "03 - Déployer", p: "Intégrer dans les flux réels, tester sur des dossiers concrets, sécuriser les accès et former les collaborateurs." },
      { h: "04 - Valider", p: "Vérifier l'adoption effective, les performances et les résultats avant de généraliser la solution." },
    ],
  },
};
