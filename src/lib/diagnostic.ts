export const PACKS = [
  {
    id: "essentiel",
    num: "01",
    name: "AXEM ESSENTIEL",
    shortName: "ESSENTIEL",
    goal: "Prendre en main l'IA.",
    includes:
      "Assistance après formation, guides et tutoriels, réponses aux questions d'utilisation, suivi initial des usages et recommandations de bonnes pratiques.",
    bullets: [
      "Assistance après formation.",
      "Guides et tutoriels.",
      "Réponses aux questions d'utilisation.",
      "Suivi initial des usages.",
      "Recommandations de bonnes pratiques.",
    ],
  },
  {
    id: "performance",
    num: "02",
    name: "AXEM PERFORMANCE",
    shortName: "PERFORMANCE",
    goal: "Faire évoluer les usages.",
    includes:
      "Tout le contenu Essentiel + support technique prioritaire, optimisation des automatisations, suivi des agents IA, bilan périodique des performances et formation complémentaire selon les besoins.",
    bullets: [
      "Tout le contenu Essentiel.",
      "Support technique prioritaire.",
      "Optimisation des automatisations.",
      "Suivi des agents IA.",
      "Bilan périodique des performances.",
      "Formation complémentaire selon les besoins.",
    ],
  },
  {
    id: "partenaire",
    num: "03",
    name: "AXEM PARTENAIRE",
    shortName: "PARTENAIRE",
    goal: "Faire de l'IA un levier durable.",
    includes:
      "Tout le contenu Performance + référent dédié selon le périmètre contractuel, points de suivi réguliers, évolutions, nouveaux cas d'usage, accompagnement des collaborateurs et feuille de route IA évolutive.",
    bullets: [
      "Tout le contenu Performance.",
      "Référent dédié selon le périmètre contractuel.",
      "Points de suivi réguliers.",
      "Évolutions et nouveaux cas d'usage.",
      "Accompagnement des collaborateurs.",
      "Feuille de route IA évolutive.",
    ],
  },
] as const;

export type PackId = (typeof PACKS)[number]["id"];

export const SECTORS = {
  industrie: "Industrie",
  services_b2b: "Services B2B & Conseil",
  commerce_retail: "Commerce / E-commerce / Retail",
  finance_assurance: "Finance / Assurance / Comptabilité",
  btp_immo: "Immobilier / BTP / Architecture",
  sante: "Santé / Médical / Pharma",
  logistique: "Logistique / Transport",
  tech_numerique: "Tech / Logiciels / Médias",
  autre: "Autre secteur",
} as const;
export type SectorId = keyof typeof SECTORS;

export const COMPANY_SIZES = {
  "1-10": "1 à 10 collaborateurs (TPE)",
  "11-50": "11 à 50 collaborateurs (PME)",
  "51-250": "51 à 250 collaborateurs (PME / ETI)",
  "251+": "Plus de 250 collaborateurs (ETI / Grand compte)",
} as const;
export type CompanySizeId = keyof typeof COMPANY_SIZES;

export const ROLES = {
  direction: "Dirigeant / Direction",
  operations: "Direction des opérations",
  commercial: "Commercial / Relation client",
  finance: "Finance / Administration",
  it: "IT / Systèmes d'information",
  rh: "Ressources humaines",
} as const;
export type RoleId = keyof typeof ROLES;

export const OBJECTIVES = {
  reduire_taches: "Réduire les tâches répétitives",
  reduire_couts: "Réduire les coûts opérationnels",
  accelerer_dossiers: "Accélérer le traitement des dossiers",
  diminuer_erreurs: "Diminuer les erreurs humaines",
  ameliorer_client: "Améliorer la relation client",
  circulation_info: "Améliorer la circulation de l'information",
  augmenter_productivite: "Augmenter la productivité",
  fiabiliser_operations: "Fiabiliser les opérations",
  pilotage_activite: "Améliorer le pilotage de l'activité",
} as const;
export type ObjectiveId = keyof typeof OBJECTIVES;

export const PROCESS_DOMAINS = {
  admin_doc: { title: "Administration et gestion documentaire", sub: "Classement, extraction, archivage", defaultTask: "devis_facturation" as const },
  emails: { title: "Gestion des e-mails", sub: "Tri, réponses, transferts", defaultTask: "tri_emails" as const },
  commercial_crm: { title: "Commercial et CRM", sub: "Devis, relances, mises à jour CRM", defaultTask: "devis_facturation" as const },
  relation_client: { title: "Relation client et service après-vente", sub: "Réponses récurrentes, tickets", defaultTask: "support_n1" as const },
  finance_compta: { title: "Finance, comptabilité et facturation", sub: "Factures, rapprochements, relances", defaultTask: "devis_facturation" as const },
  rh: { title: "Ressources humaines", sub: "Onboarding, contrats, demandes internes", defaultTask: "redaction_cr" as const },
  operations_prod: { title: "Gestion des opérations et production", sub: "Suivi d'activité, commandes, plannings", defaultTask: "planification" as const },
  reporting: { title: "Reporting et analyse de données", sub: "Collecte et consolidation", defaultTask: "saisie_reporting" as const },
  projets_coord: { title: "Gestion de projets et coordination", sub: "Comptes rendus, jalons, actions", defaultTask: "planification" as const },
  marketing_comm: { title: "Marketing et communication", sub: "Contenus, campagnes, veille", defaultTask: "redaction_cr" as const },
  autre: { title: "Autre processus", sub: "Autre activité opérationnelle", defaultTask: "planification" as const },
} as const;
export type ProcessDomainId = keyof typeof PROCESS_DOMAINS;

export const SERVICES = {
  direction: "Direction & pilotage",
  commercial: "Commercial & CRM",
  finance: "Finance, comptabilité & facturation",
  operations: "Opérations & production",
  support_client: "Relation client & SAV",
  rh_admin: "RH & administration",
  marketing: "Marketing & communication",
} as const;
export type ServiceId = keyof typeof SERVICES;

export const REPETITIVE_TASKS = {
  saisie_reporting: "Saisie de données & reporting",
  tri_emails: "Tri d'e-mails & demandes entrantes",
  devis_facturation: "Devis, facturation & relances",
  planification: "Planification & suivi de projets",
  redaction_cr: "Comptes rendus & documents",
  support_n1: "Support N1 & réponses récurrentes",
} as const;
export type TaskId = keyof typeof REPETITIVE_TASKS;

export const TOOLS = {
  m365: "Microsoft 365 / Outlook",
  gworkspace: "Google Workspace",
  excel_sheets: "Excel / Google Sheets",
  crm: "CRM (HubSpot, Salesforce, Pipedrive...)",
  erp_compta: "ERP / Facturation / Comptabilité",
  ticketing: "Outil de support / ticketing",
  autre: "Outils métier / fichiers internes",
} as const;
export type ToolId = keyof typeof TOOLS;

export const OPERATIONAL_DIFFICULTIES = {
  double_saisie: "Double saisie",
  retards_traitement: "Retards de traitement",
  accumulation_dossiers: "Accumulation de dossiers",
  infos_dispersees: "Informations dispersées",
  erreurs_saisie: "Erreurs de saisie",
  donnees_manquantes: "Données manquantes",
  taches_repetitives: "Tâches répétitives",
  manque_visibilite: "Manque de visibilité",
  dependance_personnes: "Dépendance à certaines personnes",
  recherche_info_difficile: "Difficulté à retrouver les informations",
  trop_manipulations: "Trop de manipulations entre logiciels",
  retards_reponse_clients: "Retards de réponse aux clients",
  controles_manuels: "Contrôles manuels trop nombreux",
} as const;
export type DifficultyId = keyof typeof OPERATIONAL_DIFFICULTIES;

export type Level3 = "faible" | "moyenne" | "elevee";
export type DataQualityLevel = "insuffisante" | "moyenne" | "bonne";
export type RulesLevel = "non_documentees" | "partielles" | "claires";
export type HumanInterventionLevel = "faible" | "moyenne" | "indispensable";
export type IntegrationComplexity = "simple" | "intermediaire" | "complexe";
export type OccurrencePeriod = "jour" | "semaine" | "mois";

export type ProcessTaskInput = {
  id: string;
  nom: string;
  description: string;
  domaine: ProcessDomainId;
  service: ServiceId;
  collaborateursImpliques: number;
  volumeParCollaborateur: boolean;
  occurrences: number;
  periode: OccurrencePeriod;
  dureeMinutes: number;
  tempsPreparationMin: number;
  tempsVerificationMin: number;
  ressaisiesManuelles: number;
  erreursMois: number;
  tempsCorrectionMin: number;
  repetitivite: Level3;
  standardisation: Level3;
  variabilite: Level3;
  complexite: Level3;
  qualiteDonnees: DataQualityLevel;
  reglesMetier: RulesLevel;
  validationHumaine: HumanInterventionLevel;
  sensibiliteDonnees: Level3;
  integrationTechnique: IntegrationComplexity;
  outils: string;
};

export type ScenarioHypothesis = {
  id: "prudent" | "central" | "ambitieux";
  label: string;
  /** Part du volume éligible à l'automatisation (A, 0..1) */
  tauxEligibiliteA: number;
  /** Taux de réussite automatique (R, 0..1) */
  tauxReussiteR: number;
  /** Taux d'adoption par les équipes (U, 0..1) */
  tauxAdoptionU: number;
  /** Temps humain résiduel par occurrence automatisée en proportion de T (H/T, 0..1) */
  ratioTempsResiduelH: number;
  /** Temps annuel d'exceptions et maintenance en proportion de H0 (E/H0, 0..1) */
  ratioExceptionsE: number;
};

export const DEFAULT_SCENARIO_HYPOTHESES: ScenarioHypothesis[] = [
  {
    id: "prudent",
    label: "Scénario prudent",
    tauxEligibiliteA: 0.45,
    tauxReussiteR: 0.8,
    tauxAdoptionU: 0.75,
    ratioTempsResiduelH: 0.3,
    ratioExceptionsE: 0.06,
  },
  {
    id: "central",
    label: "Scénario central",
    tauxEligibiliteA: 0.65,
    tauxReussiteR: 0.88,
    tauxAdoptionU: 0.85,
    ratioTempsResiduelH: 0.2,
    ratioExceptionsE: 0.05,
  },
  {
    id: "ambitieux",
    label: "Scénario ambitieux",
    tauxEligibiliteA: 0.85,
    tauxReussiteR: 0.94,
    tauxAdoptionU: 0.92,
    ratioTempsResiduelH: 0.12,
    ratioExceptionsE: 0.04,
  },
];

export type ProjectCostsInput = {
  /** Indique si un chiffrage réel ou estimé du projet est saisi. Sinon le ROI financier reste non calculable. */
  coutsConnus: boolean;
  // Coûts initiaux
  auditCadrage: number;
  developpementConfig: number;
  integrationOutils: number;
  nettoyageDonnees: number;
  testsRecette: number;
  formationInitiale: number;
  conduiteChangement: number;
  // Coûts récurrents annuels
  licencesAnnuelles: number;
  apiIaAnnuelles: number;
  hebergementMaintenanceSupport: number;
  evolutionsFormationContinue: number;
};

export type MonetizableBenefitsInput = {
  /** Indique si des économies de trésorerie ou gains chiffrés sont démontrés/défendables. */
  beneficesDemontres: boolean;
  heuresSuppEviteesEurAn: number;
  sousTraitanceReduiteEurAn: number;
  recrutementEviteEurAn: number;
  capaciteAdditionnelleEurAn: number;
  erreursEviteesEurAn: number;
  delaisEtRetentionEurAn: number;
  /** Montée en charge moyenne des bénéfices sur 12 mois (0..1), ex. 0.75 si mise en production progressive */
  facteurMonteeEnChargeAn1: number;
};

export type VolumeMetricsInput = {
  precision: "exacte" | "fourchette";
  dossiersSemaine: string;
  documentsTraites: string;
  demandesEntrantes: string;
  facturesDevis: string;
  emailsConcernes: string;
  rapportsProduits: string;
};

export type Answers = {
  // Étape 1 - Contexte entreprise
  entrepriseNom: string;
  secteur: SectorId;
  tailleEntreprise: CompanySizeId;
  collaborateursTotal: number;
  collaborateurs: number;
  servicesConcernes: ServiceId[];
  servicePrincipal: ServiceId;
  fonction: RoleId;
  objectifs: ObjectiveId[];
  priorite: ObjectiveId;

  // Étape 2 - Processus & volumes
  domaineChronophage: ProcessDomainId;
  tachesRepetitives: TaskId[];
  tacheLibre: string;
  processTasks: ProcessTaskInput[];
  useDetailedTasks: boolean;
  heuresParSemaine: number;
  semainesParAn: number;
  tauxHoraire: number;
  outils: ToolId[];
  outilsTexte: string;
  difficultes: DifficultyId[];
  volumes: VolumeMetricsInput;

  // Paramètres ROI & scénarios modifiables
  hypotheses: ScenarioHypothesis[];
  coutsProjet: ProjectCostsInput;
  beneficesMonetisables: MonetizableBenefitsInput;

  // Qualification d'accompagnement
  indicateurs: boolean;
  gouvernance: boolean;
  support: "aucun" | "interne" | "prestataire";
};

export const DEFAULT_PROCESS_TASKS: ProcessTaskInput[] = [
  {
    id: "task-1",
    nom: "Tri des e-mails entrants et routage vers le service concerné",
    description: "Lecture, classification manuelle des demandes clients/internes et transfert vers Outlook ou le CRM.",
    domaine: "emails",
    service: "operations",
    collaborateursImpliques: 6,
    volumeParCollaborateur: true,
    occurrences: 5,
    periode: "semaine",
    dureeMinutes: 35,
    tempsPreparationMin: 5,
    tempsVerificationMin: 5,
    ressaisiesManuelles: 2,
    erreursMois: 3,
    tempsCorrectionMin: 15,
    repetitivite: "elevee",
    standardisation: "moyenne",
    variabilite: "moyenne",
    complexite: "faible",
    qualiteDonnees: "moyenne",
    reglesMetier: "partielles",
    validationHumaine: "moyenne",
    sensibiliteDonnees: "moyenne",
    integrationTechnique: "simple",
    outils: "Microsoft 365 / Outlook, Excel",
  },
];

export const DEFAULT_ANSWERS: Answers = {
  entrepriseNom: "",
  secteur: "industrie",
  tailleEntreprise: "11-50",
  collaborateursTotal: 25,
  collaborateurs: 6,
  servicesConcernes: ["operations"],
  servicePrincipal: "operations",
  fonction: "direction",
  objectifs: ["reduire_taches", "diminuer_erreurs"],
  priorite: "reduire_taches",

  domaineChronophage: "emails",
  tachesRepetitives: ["tri_emails", "saisie_reporting"],
  tacheLibre: "",
  processTasks: DEFAULT_PROCESS_TASKS,
  useDetailedTasks: false,
  heuresParSemaine: 5,
  semainesParAn: 45,
  tauxHoraire: 45,
  outils: ["m365", "excel_sheets"],
  outilsTexte: "",
  difficultes: ["double_saisie", "retards_traitement"],
  volumes: {
    precision: "fourchette",
    dossiersSemaine: "20 à 40",
    documentsTraites: "30 à 60",
    demandesEntrantes: "40 à 80",
    facturesDevis: "15 à 30",
    emailsConcernes: "80 à 150",
    rapportsProduits: "2 à 5",
  },

  hypotheses: DEFAULT_SCENARIO_HYPOTHESES,
  coutsProjet: {
    coutsConnus: false,
    auditCadrage: 0,
    developpementConfig: 0,
    integrationOutils: 0,
    nettoyageDonnees: 0,
    testsRecette: 0,
    formationInitiale: 0,
    conduiteChangement: 0,
    licencesAnnuelles: 0,
    apiIaAnnuelles: 0,
    hebergementMaintenanceSupport: 0,
    evolutionsFormationContinue: 0,
  },
  beneficesMonetisables: {
    beneficesDemontres: false,
    heuresSuppEviteesEurAn: 0,
    sousTraitanceReduiteEurAn: 0,
    recrutementEviteEurAn: 0,
    capaciteAdditionnelleEurAn: 0,
    erreursEviteesEurAn: 0,
    delaisEtRetentionEurAn: 0,
    facteurMonteeEnChargeAn1: 0.75,
  },

  indicateurs: false,
  gouvernance: false,
  support: "aucun",
};

export const WORKING_WEEKS_PER_YEAR = 45;
export const HOURS_PER_FTE_YEAR = 1607;
export const AXEM_EMAIL = "contact@axem-impact360.com";

/** Convertit un nombre d'occurrences selon sa période (jour, semaine, mois) en volume annuel V sans mélanger les unités. */
export function convertOccurrencesToAnnual(occurrences: number, periode: OccurrencePeriod, weeksPerYear: number): number {
  const safeOcc = Math.max(0, occurrences);
  const safeWeeks = Math.min(52, Math.max(1, weeksPerYear));
  if (periode === "jour") return safeOcc * 5 * safeWeeks;
  if (periode === "semaine") return safeOcc * safeWeeks;
  return safeOcc * 12;
}

/** Calcule les heures annuelles H0 d'une tâche détaillée en évitant le double comptage entre collaborateurs. */
export function calculateDetailedTaskHours(task: ProcessTaskInput, weeksPerYear: number): { volumeAnnuelV: number; dureeUnitaireHeuresT: number; heuresAnnuellesH0: number } {
  const baseV = convertOccurrencesToAnnual(task.occurrences, task.periode, weeksPerYear);
  const multiplier = task.volumeParCollaborateur ? Math.max(1, Math.round(task.collaborateursImpliques || 1)) : 1;
  const volumeAnnuelV = baseV * multiplier;
  const totalMinutes =
    Math.max(1, task.dureeMinutes) +
    Math.max(0, task.tempsPreparationMin) +
    Math.max(0, task.tempsVerificationMin) +
    Math.max(0, task.ressaisiesManuelles) * 2;
  const correctionAnnualMinutes = Math.max(0, task.erreursMois) * 12 * Math.max(0, task.tempsCorrectionMin);
  const dureeUnitaireHeuresT = totalMinutes / 60;
  const heuresAnnuellesH0 = volumeAnnuelV * dureeUnitaireHeuresT + correctionAnnualMinutes / 60;
  return { volumeAnnuelV, dureeUnitaireHeuresT, heuresAnnuellesH0 };
}

export type AutomatabilityCategory =
  | "Automatisation potentiellement simple"
  | "Automatisation avec contrôle humain"
  | "Assistance par IA"
  | "Automatisation partielle"
  | "Processus à optimiser avant automatisation"
  | "Processus non recommandé à automatiser à ce stade";

export type PriorityTier = "Priorité 1" | "Priorité 2" | "Priorité 3" | "Non prioritaire";

export type TaskEvaluation = {
  taskId: string;
  taskName: string;
  domaineLabel: string;
  serviceLabel: string;
  heuresAnnuelles: number;
  scoreFaisabilite: number;
  scorePotentiel: number;
  categorie: AutomatabilityCategory;
  prioriteNiveau: PriorityTier;
  justificationPriorite: string;
  technologie: string;
  problemeIdentifie: string;
  solutionEnvisagee: string;
  fonctionnementPropose: string;
  niveauFaisabilite: "Élevée" | "Moyenne" | "Conditionnelle";
  dependancesTechniques: string;
  risquesEtLimites: string;
  validationHumaineTexte: string;
  donneesTestNecessaires: string;
};

/** Évalue individuellement une tâche métier sur les 10 critères sans classer automatiquement toute tâche répétitive comme automatisable. */
export function evaluateTaskAutomatability(task: ProcessTaskInput, weeksPerYear: number): TaskEvaluation {
  const { heuresAnnuellesH0 } = calculateDetailedTaskHours(task, weeksPerYear);
  const scoreMap: Record<Level3, number> = { faible: 1, moyenne: 2, elevee: 3 };
  const stdScore = scoreMap[task.standardisation];
  const repScore = scoreMap[task.repetitivite];
  const varPenalty = scoreMap[task.variabilite]; // 3 = forte variabilité
  const compPenalty = scoreMap[task.complexite];
  const dataScore = task.qualiteDonnees === "bonne" ? 3 : task.qualiteDonnees === "moyenne" ? 2 : 1;
  const rulesScore = task.reglesMetier === "claires" ? 3 : task.reglesMetier === "partielles" ? 2 : 1;
  const intScore = task.integrationTechnique === "simple" ? 3 : task.integrationTechnique === "intermediaire" ? 2 : 1;

  const feasibilityRaw = (stdScore * 16 + dataScore * 14 + rulesScore * 14 + intScore * 14 + (4 - varPenalty) * 10 + (4 - compPenalty) * 8) / 2.3;
  const scoreFaisabilite = Math.min(96, Math.max(18, Math.round(feasibilityRaw)));
  const volumeBonus = Math.min(35, Math.round(heuresAnnuellesH0 / 12));
  const scorePotentiel = Math.min(98, Math.max(20, Math.round(scoreFaisabilite * 0.6 + repScore * 8 + volumeBonus * 0.7)));

  let categorie: AutomatabilityCategory;
  if (task.qualiteDonnees === "insuffisante" || task.reglesMetier === "non_documentees") {
    categorie = "Processus à optimiser avant automatisation";
  } else if (task.sensibiliteDonnees === "elevee" && task.integrationTechnique === "complexe" && task.standardisation === "faible") {
    categorie = "Processus non recommandé à automatiser à ce stade";
  } else if (task.validationHumaine === "indispensable") {
    categorie = task.variabilite === "elevee" ? "Assistance par IA" : "Automatisation avec contrôle humain";
  } else if (task.standardisation === "elevee" && task.variabilite === "faible" && task.integrationTechnique !== "complexe") {
    categorie = "Automatisation potentiellement simple";
  } else if (task.variabilite === "elevee") {
    categorie = "Assistance par IA";
  } else {
    categorie = "Automatisation partielle";
  }

  let prioriteNiveau: PriorityTier;
  let justificationPriorite: string;
  if (categorie === "Processus non recommandé à automatiser à ce stade" || heuresAnnuellesH0 < 40) {
    prioriteNiveau = "Non prioritaire";
    justificationPriorite =
      heuresAnnuellesH0 < 40
        ? "Volume annuel inférieur à 40 h : le coût de mise en place dépasserait probablement le temps récupéré."
        : "Sensibilité élevée, variabilité forte et intégration complexe : un modèle simple suffit sans projet lourd.";
  } else if (categorie === "Processus à optimiser avant automatisation") {
    prioriteNiveau = "Priorité 3";
    justificationPriorite =
      "Des règles métier claires ou un assainissement des données doivent précéder toute automatisation sous peine d'automatiser des erreurs.";
  } else if (scoreFaisabilite >= 65 && heuresAnnuellesH0 >= 100) {
    prioriteNiveau = "Priorité 1";
    justificationPriorite =
      "Processus structuré à volume significatif et intégration accessible : bon équilibre entre faisabilité technique, sécurité et temps récupérable.";
  } else {
    prioriteNiveau = "Priorité 2";
    justificationPriorite =
      "Opportunité pertinente nécessitant un cadrage sur les exceptions, les connecteurs outils et les points de validation humaine.";
  }

  const techByDomain: Record<ProcessDomainId, { tech: string; problem: string; sol: string; flow: string }> = {
    emails: {
      tech: "Automatisation des e-mails & classification IA",
      problem: "Surcharge de tri manuel, délais de réponse hétérogènes et routage manuel entre boîtes.",
      sol: "Classement automatique des demandes et préparation de brouillons avec validation humaine avant envoi.",
      flow: "Lecture du message entrant -> identification d'intention et d'urgence -> pré-rédaction et routage -> validation collaborateur.",
    },
    admin_doc: {
      tech: "Extraction de documents (OCR) & automatisation de workflows",
      problem: "Ressaisies répétitives depuis des PDF ou pièces jointes et risque d'oubli documentaire.",
      sol: "Pipeline d'extraction structurée, contrôle de champs obligatoires et classement automatisé.",
      flow: "Réception pièce -> OCR et extraction -> vérification des champs manquants -> écriture vers dossier/ERP après validation.",
    },
    commercial_crm: {
      tech: "Intégration CRM & génération de documents",
      problem: "Double saisie entre e-mails, devis et CRM ; relances commerciales irrégulières.",
      sol: "Synchronisation CRM, pré-remplissage de propositions et rappels de suivi contextualisés.",
      flow: "Demande qualifiée -> fiche CRM enrichie -> brouillon de devis/relance -> validation commerciale avant émission.",
    },
    relation_client: {
      tech: "Assistant interne & recherche intelligente sur base documentaire",
      problem: "Réponses récurrentes mobilisant les équipes et recherche manuelle dans l'historique client.",
      sol: "Copilote sourcé proposant une réponse appuyée sur vos procédures validées.",
      flow: "Ticket entrant -> recherche dans la base interne -> proposition sourcée -> envoi ou escalade humaine.",
    },
    finance_compta: {
      tech: "OCR comptable, API et contrôles de cohérence",
      problem: "Contrôles manuels chronophages sur factures, rapprochements et relances d'impayés.",
      sol: "Pré-contrôle automatique des montants/échéances et préparation des relances par niveau.",
      flow: "Pièce reçue -> vérification TVA/échéance -> alerte en cas d'écart -> validation DAF/comptable.",
    },
    rh: {
      tech: "Workflows d'onboarding & assistant procédures internes",
      problem: "Sollicitations répétitives sur les règles internes et constitution manuelle des dossiers.",
      sol: "Checklists automatisées d'entrée/sortie et réponses sourcées sur les règles RH validées.",
      flow: "Déclencheur contrat -> génération des documents types -> validation RH -> suivi des signatures.",
    },
    operations_prod: {
      tech: "Orchestration de workflows & interconnexion API",
      problem: "Dispersion d'informations entre terrain, planning et logiciels de suivi.",
      sol: "Synchronisation automatisée des statuts et alertes sur les dossiers en retard.",
      flow: "Événement métier -> mise à jour multi-outils -> notification ciblée des responsables.",
    },
    reporting: {
      tech: "Tableaux de bord automatisés & agrégation planifiée",
      problem: "Exports manuels et copier-coller récurrents dans Excel/Sheets avant chaque comité.",
      sol: "Collecte planifiée depuis les sources existantes et synthèse structurée avec contrôle d'écarts.",
      flow: "Extraction planifiée -> normalisation des unités -> calcul KPIs -> diffusion après relecture.",
    },
    projets_coord: {
      tech: "Assistants internes & workflows de coordination",
      problem: "Temps perdu à rédiger les comptes rendus et suivre manuellement les actions.",
      sol: "Structuration des comptes rendus et suivi des échéances avec validation du chef de projet.",
      flow: "Notes brutes -> extraction décisions/responsables -> validation -> rappels d'échéance.",
    },
    marketing_comm: {
      tech: "Assistance à la génération structurée & veille",
      problem: "Temps de première rédaction et adaptation multi-formats.",
      sol: "Préparation de trames alignées sur votre charte, systématiquement relues en interne.",
      flow: "Brief interne -> proposition de trame sourcée -> relecture et ajustement éditorial.",
    },
    autre: {
      tech: "Cartographie de flux & API ciblée",
      problem: "Manipulation manuelle répétitive entre plusieurs outils non connectés.",
      sol: "Connecteur API simple et journalisation des actions avec reprise manuelle possible.",
      flow: "Entrée standardisée -> traitement guidé -> contrôle -> sortie vers l'outil cible.",
    },
  };

  const info = techByDomain[task.domaine];
  const niveauFaisabilite = scoreFaisabilite >= 68 ? "Élevée" : scoreFaisabilite >= 45 ? "Moyenne" : "Conditionnelle";

  return {
    taskId: task.id,
    taskName: task.nom || PROCESS_DOMAINS[task.domaine].title,
    domaineLabel: PROCESS_DOMAINS[task.domaine].title,
    serviceLabel: SERVICES[task.service],
    heuresAnnuelles: Math.round(heuresAnnuellesH0),
    scoreFaisabilite,
    scorePotentiel,
    categorie,
    prioriteNiveau,
    justificationPriorite,
    technologie: info.tech,
    problemeIdentifie: info.problem,
    solutionEnvisagee: info.sol,
    fonctionnementPropose: info.flow,
    niveauFaisabilite,
    dependancesTechniques: `${task.outils || "Outils actuels"} - connecteurs API/export (${task.integrationTechnique})`,
    risquesEtLimites:
      task.sensibiliteDonnees === "elevee"
        ? "Données sensibles : cloisonnement des accès, anonymisation et hébergement encadré obligatoires."
        : "Les cas exceptionnels ou données incomplètes restent orientés vers une validation humaine.",
    validationHumaineTexte:
      task.validationHumaine === "indispensable"
        ? "Validation humaine systématique requise avant toute décision ou envoi externe."
        : task.validationHumaine === "moyenne"
          ? "Relecture par échantillonnage et sur les écarts détectés."
          : "Supervision légère et journal d'audit automatique.",
    donneesTestNecessaires: "Un échantillon représentatif de 20 à 30 dossiers réels anonymisés.",
  };
}

/** Formule recommandée selon la maturité, la gouvernance et la charge annuelle. */
export function recommendPack(a: Answers): PackId {
  if (a.gouvernance || a.tailleEntreprise === "251+" || a.priorite === "pilotage_activite") return "partenaire";
  const weeks = Math.min(52, Math.max(1, a.semainesParAn || WORKING_WEEKS_PER_YEAR));
  const annualHours = computeCurrentAnnualHours(a, weeks);
  if (a.indicateurs || a.difficultes.includes("manque_visibilite") || annualHours >= 1800) {
    return "performance";
  }
  return "essentiel";
}

/** Calcule H0 = temps annuel actuel sans double comptage. */
export function computeCurrentAnnualHours(a: Answers, weeksOverride?: number): number {
  const weeks = Math.min(52, Math.max(1, Math.round(weeksOverride ?? a.semainesParAn ?? WORKING_WEEKS_PER_YEAR)));
  if (a.useDetailedTasks && a.processTasks.length > 0) {
    const sum = a.processTasks.reduce((acc, t) => acc + calculateDetailedTaskHours(t, weeks).heuresAnnuellesH0, 0);
    return Math.round(sum);
  }
  const collaborateurs = Math.max(1, Math.round(a.collaborateurs));
  const heuresParSemaine = Math.max(0.5, a.heuresParSemaine);
  return Math.round(collaborateurs * heuresParSemaine * weeks);
}

export type ImpactScenario = {
  id: "prudent" | "central" | "ambitieux";
  label: string;
  heuresInitialesH0: number;
  partAutomatiseePourcent: number;
  heuresBrutesAutomatisees: number;
  tempsResiduelEtExceptions: number;
  heuresLiberees: number;
  etpEquivalents: number;
  valeurCapaciteLiberee: number;
  hypotheseResume: string;
};

export type EconomicImpact = {
  heuresAnnuelles: number;
  collaborateursConcernes: number;
  tempsMoyenParCollaborateur: number;
  valeurTempsAnnuel: number;
  noteValorisation: string;
  coutEstime: {
    coutsConnus: boolean;
    initial: number;
    recurrentAnnuel: number;
    totalAn1: number;
  };
  beneficesFinanciersNetsAn1: number;
  scenarios: ImpactScenario[];
  roiPourcent: number | null;
  delaiRetourMois: number | null;
  roiStatutMessage: string;
};

/** Calcule l'impact réaliste (Va = V*A*R*U, Hr = Va*H + E, Hlibéré = Va*T - Hr) et sépare valeur théorique, capacité récupérée et économies réelles. */
export function calculateEconomicImpact(a: Answers, _packId?: PackId): EconomicImpact {
  const weeks = Math.min(52, Math.max(1, Math.round(a.semainesParAn || WORKING_WEEKS_PER_YEAR)));
  const tauxHoraire = Math.max(10, a.tauxHoraire || 15);
  const collaborateursConcernes = a.useDetailedTasks && a.processTasks.length > 0
    ? Math.max(1, Math.max(...a.processTasks.map((t) => Math.max(1, t.collaborateursImpliques))))
    : Math.max(1, Math.round(a.collaborateurs));

  const heuresAnnuelles = computeCurrentAnnualHours(a, weeks);
  const tempsMoyenParCollaborateur = Math.round((heuresAnnuelles / collaborateursConcernes) * 10) / 10;
  const valeurTempsAnnuel = Math.round(heuresAnnuelles * tauxHoraire);

  const hypotheses = a.hypotheses?.length === 3 ? a.hypotheses : DEFAULT_SCENARIO_HYPOTHESES;
  const scenarios: ImpactScenario[] = hypotheses.map((hyp) => {
    const rateVa = Math.min(1, Math.max(0, hyp.tauxEligibiliteA * hyp.tauxReussiteR * hyp.tauxAdoptionU));
    const heuresBrutesAutomatisees = heuresAnnuelles * rateVa;
    const tempsResiduelEtExceptions = heuresBrutesAutomatisees * hyp.ratioTempsResiduelH + heuresAnnuelles * hyp.ratioExceptionsE;
    const heuresLiberees = Math.max(0, Math.round(heuresBrutesAutomatisees - tempsResiduelEtExceptions));
    const partAutomatiseePourcent = Math.round((heuresLiberees / Math.max(1, heuresAnnuelles)) * 100);
    return {
      id: hyp.id,
      label: `${hyp.label} (~${partAutomatiseePourcent} % net)`,
      heuresInitialesH0: heuresAnnuelles,
      partAutomatiseePourcent,
      heuresBrutesAutomatisees: Math.round(heuresBrutesAutomatisees),
      tempsResiduelEtExceptions: Math.round(tempsResiduelEtExceptions),
      heuresLiberees,
      etpEquivalents: Math.round((heuresLiberees / HOURS_PER_FTE_YEAR) * 100) / 100,
      valeurCapaciteLiberee: Math.round(heuresLiberees * tauxHoraire),
      hypotheseResume: `A=${Math.round(hyp.tauxEligibiliteA * 100)}% x R=${Math.round(hyp.tauxReussiteR * 100)}% x U=${Math.round(hyp.tauxAdoptionU * 100)}% - résiduel ${Math.round(hyp.ratioTempsResiduelH * 100)}% & exceptions ${Math.round(hyp.ratioExceptionsE * 100)}%`,
    };
  });

  const c = a.coutsProjet;
  const initial = Math.max(0, c.auditCadrage + c.developpementConfig + c.integrationOutils + c.nettoyageDonnees + c.testsRecette + c.formationInitiale + c.conduiteChangement);
  const recurrentAnnuel = Math.max(0, c.licencesAnnuelles + c.apiIaAnnuelles + c.hebergementMaintenanceSupport + c.evolutionsFormationContinue);
  const totalAn1 = initial + recurrentAnnuel;

  const b = a.beneficesMonetisables;
  const sumRawBenefits = Math.max(
    0,
    b.heuresSuppEviteesEurAn +
      b.sousTraitanceReduiteEurAn +
      b.recrutementEviteEurAn +
      b.capaciteAdditionnelleEurAn +
      b.erreursEviteesEurAn +
      b.delaisEtRetentionEurAn,
  );
  const ramp = Math.min(1, Math.max(0.1, b.facteurMonteeEnChargeAn1 || 0.75));
  const beneficesFinanciersNetsAn1 = b.beneficesDemontres ? Math.round(sumRawBenefits * ramp) : 0;

  let roiPourcent: number | null = null;
  let delaiRetourMois: number | null = null;
  let roiStatutMessage = "";

  if (!c.coutsConnus || totalAn1 <= 0) {
    roiStatutMessage = "ROI non calculable à ce stade : un chiffrage du projet est nécessaire.";
  } else if (!b.beneficesDemontres || beneficesFinanciersNetsAn1 <= 0) {
    roiStatutMessage = "Valeur de capacité estimée, mais économies de trésorerie non démontrées.";
  } else {
    roiPourcent = Math.round(((beneficesFinanciersNetsAn1 - totalAn1) / totalAn1) * 100);
    // Délai de retour tenant compte du coût initial + coût récurrent mensuel vs bénéfice mensuel après montée en charge
    const monthlyBenefit = sumRawBenefits / 12;
    const monthlyRecurrent = recurrentAnnuel / 12;
    let cumCost = initial;
    let cumBenefit = 0;
    for (let m = 1; m <= 60; m++) {
      const mFactor = m <= 2 ? 0.3 : m <= 4 ? 0.7 : 1;
      cumCost += monthlyRecurrent;
      cumBenefit += monthlyBenefit * mFactor;
      if (cumBenefit >= cumCost) {
        delaiRetourMois = m;
        break;
      }
    }
    roiStatutMessage =
      roiPourcent >= 0
        ? `ROI prévisionnel sur 12 mois calculé sur bénéfices monétisables saisis (${delaiRetourMois ? `retour au mois ${delaiRetourMois}` : "> 60 mois"}).`
        : "Les bénéfices monétisables saisis ne couvrent pas les coûts totaux sur 12 mois.";
  }

  return {
    heuresAnnuelles,
    collaborateursConcernes,
    tempsMoyenParCollaborateur,
    valeurTempsAnnuel,
    noteValorisation: "Il s'agit d'une valorisation indicative du temps de travail mobilisé, et non nécessairement d'une dépense financière supprimable.",
    coutEstime: {
      coutsConnus: c.coutsConnus && totalAn1 > 0,
      initial,
      recurrentAnnuel,
      totalAn1,
    },
    beneficesFinanciersNetsAn1,
    scenarios,
    roiPourcent,
    delaiRetourMois,
    roiStatutMessage,
  };
}

export type KpiSuiviRow = {
  indicateur: string;
  valeurInitiale: string;
  objectif: string;
  valeurMesuree: string;
  dateMesure: string;
  sourceDonnees: string;
  ecartConstate: string;
};

export type ReportSection = {
  numero: number;
  titre: string;
  contenu: string[];
};

export type DiagnosticReport = {
  pack: (typeof PACKS)[number];
  scoreMaturationIA: number;
  indiceFiabilite: { niveau: "Élevée" | "Modérée" | "Indicative"; raison: string };
  alertesCoherence: string[];
  impact: EconomicImpact;
  taskEvaluations: TaskEvaluation[];
  kpisSuivi: KpiSuiviRow[];
  justifications: string[];
  rapportSections: ReportSection[];
};

/** Construit le diagnostic complet en 9 étapes : maturité, alertes, évaluations par tâche, impact réaliste, KPIs Avant/Après et rapport 7 sections. */
export function analyzeDiagnostic(a: Answers): DiagnosticReport {
  const packId = recommendPack(a);
  const pack = PACKS.find((p) => p.id === packId)!;
  const impact = calculateEconomicImpact(a, packId);
  const weeks = Math.min(52, Math.max(1, Math.round(a.semainesParAn || WORKING_WEEKS_PER_YEAR)));

  const tasksToEvaluate: ProcessTaskInput[] =
    a.useDetailedTasks && a.processTasks.length > 0
      ? a.processTasks
      : (a.tachesRepetitives.length > 0 ? a.tachesRepetitives : (["tri_emails", "saisie_reporting"] as TaskId[])).map((tid, idx) => {
          const shareHours = Math.max(0.5, a.heuresParSemaine / Math.max(1, a.tachesRepetitives.length || 2));
          return {
            ...DEFAULT_PROCESS_TASKS[0],
            id: `summary-${tid}-${idx}`,
            nom: REPETITIVE_TASKS[tid],
            description: a.tacheLibre || `Activité récurrente : ${REPETITIVE_TASKS[tid]}`,
            domaine: a.domaineChronophage,
            service: a.servicePrincipal,
            collaborateursImpliques: Math.max(1, a.collaborateurs),
            volumeParCollaborateur: true,
            occurrences: Math.max(1, Math.round(shareHours)),
            periode: "semaine",
            dureeMinutes: 60,
            tempsPreparationMin: 0,
            tempsVerificationMin: 0,
            ressaisiesManuelles: a.difficultes.includes("double_saisie") ? 2 : 0,
            erreursMois: a.difficultes.includes("erreurs_saisie") ? 4 : 0,
            tempsCorrectionMin: 15,
            repetitivite: "elevee",
            standardisation: a.difficultes.includes("infos_dispersees") ? "faible" : "moyenne",
            variabilite: "moyenne",
            complexite: "faible",
            qualiteDonnees: a.difficultes.includes("donnees_manquantes") ? "insuffisante" : "moyenne",
            reglesMetier: "partielles",
            validationHumaine: "moyenne",
            sensibiliteDonnees: "moyenne",
            integrationTechnique: a.outils.length >= 3 ? "intermediaire" : "simple",
            outils: a.outils.map((t) => TOOLS[t]).join(", ") || "Outils internes",
          };
        });

  const taskEvaluations = tasksToEvaluate.map((t) => evaluateTaskAutomatability(t, weeks));

  // Alertes de cohérence
  const alertesCoherence: string[] = [];
  if (a.collaborateurs > a.collaborateursTotal && a.collaborateursTotal > 0) {
    alertesCoherence.push("Le nombre de collaborateurs concernés dépasse l'effectif total renseigné.");
  }
  if (a.heuresParSemaine > 35) {
    alertesCoherence.push("Le volume hebdomadaire par collaborateur dépasse 35 h : vérifiez qu'il ne s'agit pas du total d'équipe.");
  }
  if (!a.useDetailedTasks) {
    alertesCoherence.push("Mode rapide : l'ajout des processus détaillés affinera la durée unitaire, la variabilité et les exceptions.");
  }
  if (a.difficultes.includes("donnees_manquantes") && a.difficultes.includes("infos_dispersees")) {
    alertesCoherence.push("Données manquantes et informations dispersées : prévoir un cadrage des règles et de la qualité des données avant d'automatiser.");
  }
  if (!impact.coutEstime.coutsConnus) {
    alertesCoherence.push("Aucun chiffrage de projet saisi : le ROI financier ne peut pas encore être calculé.");
  }

  // Indice de fiabilité
  let completeness = 0;
  if (a.entrepriseNom.trim()) completeness++;
  if (a.useDetailedTasks && a.processTasks.length > 0) completeness += 2;
  if (a.volumes.precision === "exacte") completeness += 2;
  if (impact.coutEstime.coutsConnus) completeness++;
  if (a.beneficesMonetisables.beneficesDemontres) completeness++;

  const indiceFiabilite =
    completeness >= 5
      ? { niveau: "Élevée" as const, raison: "Tâches détaillées, volumes précisés et coûts/bénéfices documentés." }
      : completeness >= 3
        ? { niveau: "Modérée" as const, raison: "Estimation structurée ; certains paramètres restent fondés sur des hypothèses." }
        : { niveau: "Indicative" as const, raison: "Première évaluation basée sur des ordres de grandeur à confirmer en atelier." };

  const central = impact.scenarios[1]!;
  const avgFeasibility = taskEvaluations.reduce((s, e) => s + e.scoreFaisabilite, 0) / Math.max(1, taskEvaluations.length);
  const scoreMaturationIA = Math.min(96, Math.max(32, Math.round(avgFeasibility * 0.65 + (a.indicateurs ? 12 : 0) + (a.gouvernance ? 12 : 0) + Math.min(10, a.outils.length * 3))));

  const kpisSuivi: KpiSuiviRow[] = [
    {
      indicateur: "Temps hebdo sur tâches répétitives",
      valeurInitiale: `${Math.round(impact.heuresAnnuelles / weeks)} h / sem`,
      objectif: `${Math.max(1, Math.round((impact.heuresAnnuelles - central.heuresLiberees) / weeks))} h / sem (-${central.partAutomatiseePourcent}%)`,
      valeurMesuree: "À mesurer après déploiement",
      dateMesure: "J+30 / J+90",
      sourceDonnees: "Journal des workflows & suivi équipe",
      ecartConstate: "-",
    },
    {
      indicateur: "Capacité annuelle potentiellement libérée",
      valeurInitiale: "0 h",
      objectif: `+${central.heuresLiberees} h / an (${central.etpEquivalents} ETP)`,
      valeurMesuree: "À mesurer après déploiement",
      dateMesure: "Trimestriel",
      sourceDonnees: "Revue de performance AXEM",
      ecartConstate: "-",
    },
    {
      indicateur: "Taux de reprise manuelle & d'erreur",
      valeurInitiale: a.difficultes.includes("erreurs_saisie") || a.difficultes.includes("double_saisie") ? "Élevé (saisies manuelles)" : "Non instrumenté",
      objectif: "< 5 % de reprise hors exceptions",
      valeurMesuree: "À mesurer après déploiement",
      dateMesure: "Mensuel",
      sourceDonnees: "Logs de validation humaine",
      ecartConstate: "-",
    },
    {
      indicateur: "Temps de supervision & d'adoption",
      valeurInitiale: "Non suivi",
      objectif: ">= 85 % d'usage effectif",
      valeurMesuree: "À mesurer après déploiement",
      dateMesure: "Mensuel",
      sourceDonnees: "Portail client AXEM",
      ecartConstate: "-",
    },
  ];

  const toolsText = [...a.outils.map((t) => TOOLS[t]), ...(a.outilsTexte.trim() ? [a.outilsTexte.trim()] : [])].join(", ") || "outils internes";
  const diffsText = a.difficultes.map((d) => OPERATIONAL_DIFFICULTIES[d]).join(", ") || "non précisées";

  const justifications = [
    `Temps actuel mobilisé : ${impact.heuresAnnuelles} h/an sur ${impact.collaborateursConcernes} collaborateur(s), soit une valeur théorique de temps de ${impact.valeurTempsAnnuel} €/an (non assimilable d'office à une économie de trésorerie).`,
    `Capacité récupérable selon le scénario central (tenant compte de l'éligibilité, du taux de réussite, de l'adoption et de la supervision) : ${central.heuresLiberees} h/an (${central.partAutomatiseePourcent} % net).`,
    `Difficultés principales (${diffsText}) sur ${toolsText} - formule recommandée : ${pack.name} (${pack.goal}).`,
    impact.roiStatutMessage,
  ];

  const rapportSections: ReportSection[] = [
    {
      numero: 1,
      titre: "Profil de l'entreprise",
      contenu: [
        `${a.entrepriseNom || "Entreprise non précisée"} - ${SECTORS[a.secteur]} - ${COMPANY_SIZES[a.tailleEntreprise]}`,
        `Répondant : ${ROLES[a.fonction]} | Service principal : ${SERVICES[a.servicePrincipal]}`,
        `Objectifs : ${a.objectifs.map((o) => OBJECTIVES[o]).join(", ") || OBJECTIVES[a.priorite]}`,
      ],
    },
    {
      numero: 2,
      titre: "Situation actuelle",
      contenu: [
        `${taskEvaluations.length} processus analysé(s) | Outils : ${toolsText}`,
        `Difficultés signalées : ${diffsText}`,
        `Volume déclaré : ${impact.heuresAnnuelles} h/an (${impact.tempsMoyenParCollaborateur} h/an par collaborateur concerné).`,
      ],
    },
    {
      numero: 3,
      titre: "Opportunités identifiées",
      contenu: taskEvaluations.map(
        (t) => `${t.prioriteNiveau} - ${t.taskName} : ${t.categorie} (${t.technologie}). ${t.justificationPriorite}`,
      ),
    },
    {
      numero: 4,
      titre: "Analyse économique",
      contenu: [
        `Valeur théorique du temps mobilisé : ${impact.valeurTempsAnnuel} €/an. ${impact.noteValorisation}`,
        ...impact.scenarios.map((s) => `${s.label} : ${s.heuresLiberees} h/an libérables (${s.etpEquivalents} ETP) - capacité valorisée ${s.valeurCapaciteLiberee} €/an.`),
        impact.roiPourcent !== null
          ? `ROI prévisionnel An 1 : ${impact.roiPourcent}% | Délai de retour : ${impact.delaiRetourMois ?? "> 60"} mois.`
          : impact.roiStatutMessage,
      ],
    },
    {
      numero: 5,
      titre: "Recommandations AXEM",
      contenu: [
        `Formule recommandée : ${pack.name} - ${pack.goal}`,
        ...taskEvaluations.slice(0, 3).map((t) => `${t.taskName} : ${t.solutionEnvisagee} (Contrôle humain : ${t.validationHumaineTexte})`),
      ],
    },
    {
      numero: 6,
      titre: "Feuille de route",
      contenu: [
        "1. Audit & cadrage sur 20 à 30 dossiers réels + vérification de la qualité des données.",
        "2. Expérimentation d'un premier workflow Priorité 1 avec validation humaine systématique.",
        "3. Mesure avant/après à J+30, formation des équipes et déploiement progressif.",
      ],
    },
    {
      numero: 7,
      titre: "Limites & éléments à confirmer",
      contenu: [
        `Indice de fiabilité : ${indiceFiabilite.niveau} (${indiceFiabilite.raison})`,
        ...(alertesCoherence.length > 0 ? alertesCoherence : ["Les taux A, R, U et le chiffrage détaillé devront être validés lors de l'atelier de cadrage."]),
      ],
    },
  ];

  return {
    pack,
    scoreMaturationIA,
    indiceFiabilite,
    alertesCoherence,
    impact,
    taskEvaluations,
    kpisSuivi,
    justifications,
    rapportSections,
  };
}

/** Génère un fichier calendrier .ics pour le rendez-vous client AXEM. */
export function buildCalendarIcs(params: {
  referenceId: string;
  date: string;
  slot: string;
  channel: string;
  nom: string;
  entreprise: string;
  packName: string;
}): string {
  const [hh, mm] = (params.slot || "10:00").split(":").map((v) => Number(v) || 0);
  const start = new Date(`${params.date}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00`);
  const end = new Date(start.getTime() + 45 * 60 * 1000);
  const fmt = (d: Date) =>
    `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}T${String(d.getUTCHours()).padStart(2, "0")}${String(d.getUTCMinutes()).padStart(2, "0")}00Z`;
  const stamp = fmt(new Date());

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AXEM IMPACT-360//Diagnostic IA//FR",
    "BEGIN:VEVENT",
    `UID:${params.referenceId}@axem-impact360.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:Rendez-vous Diagnostic AXEM IMPACT-360 (${params.entreprise})`,
    `DESCRIPTION:Dossier ${params.referenceId} - ${params.nom} (${params.entreprise}) - Formule ${params.packName} - Canal : ${params.channel}`,
    `LOCATION:${params.channel}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
