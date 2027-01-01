export const PACKS = [
  { id: "essential", name: "AXEM ESSENTIAL", goal: "Continuité", includes: "Surveillance, support, corrections et revue périodique" },
  { id: "performance", name: "AXEM PERFORMANCE", goal: "Optimisation", includes: "Essential + suivi de l'adoption, indicateurs et améliorations" },
  { id: "strategic", name: "AXEM STRATEGIC", goal: "Partenariat stratégique", includes: "Performance + gouvernance, feuille de route et comité de pilotage" },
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

export const TIME_LOSS_DOMAINS = {
  emails: {
    title: "Gestion des e-mails",
    sub: "Tri, réponses, transferts",
    task: "tri_emails" as const,
    piste: "AXEM pourra étudier les règles de tri, la préparation des réponses et les transferts vers vos outils, après validation du processus réel.",
  },
  documents: {
    title: "Documents et saisie",
    sub: "Extraction, classement, ressaisie",
    task: "devis_facturation" as const,
    piste: "AXEM pourra étudier l'extraction automatique de pièces, le pré-remplissage et le contrôle de cohérence documentaire.",
  },
  crm: {
    title: "Relation client / CRM",
    sub: "Relances, suivi, mises à jour",
    task: "support_n1" as const,
    piste: "AXEM pourra étudier la qualification automatique des demandes, la mise à jour CRM et les relances contextualisées.",
  },
  reporting: {
    title: "Reporting",
    sub: "Collecte et consolidation",
    task: "saisie_reporting" as const,
    piste: "AXEM pourra étudier la collecte planifiée des données et la génération automatique de tableaux de bord fiabilisés.",
  },
  reunions: {
    title: "Réunions et coordination",
    sub: "Comptes rendus, actions",
    task: "redaction_cr" as const,
    piste: "AXEM pourra étudier la synthèse structurée des échanges, l'extraction des décisions et le suivi automatique des actions.",
  },
  autre: {
    title: "Autre processus",
    sub: "Une autre activité répétitive",
    task: "planification" as const,
    piste: "AXEM pourra cartographier votre flux spécifique lors d'un échange ciblé afin d'évaluer son potentiel d'automatisation.",
  },
} as const;
export type TimeLossDomainId = keyof typeof TIME_LOSS_DOMAINS;

export const SERVICES = {
  direction: "Direction & pilotage",
  commercial: "Commercial & CRM",
  finance: "Finance, devis & facturation",
  operations: "Opérations & production",
  support_client: "Support & relation client",
  rh_admin: "RH & administratif",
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
  crm: "CRM (HubSpot, Salesforce, Pipedrive…)",
  erp_compta: "ERP / Facturation / Comptabilité",
  ticketing: "Outil de support / ticketing",
  autre: "Outils métier / fichiers internes",
} as const;
export type ToolId = keyof typeof TOOLS;

export const PAIN_POINTS = {
  double_saisie: "Double saisie manuelle",
  delais_longs: "Délais de traitement trop longs",
  perte_info: "Perte d'information entre outils",
  erreurs_conformite: "Erreurs de saisie ou oublis",
  surcharge: "Surcharge hebdomadaire des équipes",
  manque_kpi: "Manque de visibilité & d'indicateurs",
} as const;
export type PainId = keyof typeof PAIN_POINTS;

export const PRIORITIES = {
  vitesse: "Accélérer l'exécution",
  qualite: "Réduire les erreurs & sécuriser",
  temps_equipe: "Libérer du temps aux équipes",
  visibilite: "Piloter avec des indicateurs temps réel",
  experience_client: "Améliorer la réactivité client",
} as const;
export type PriorityId = keyof typeof PRIORITIES;

export type Answers = {
  secteur: SectorId;
  tailleEntreprise: CompanySizeId;
  fonction: RoleId;
  domaineChronophage: TimeLossDomainId;
  servicePrincipal: ServiceId;
  tachesRepetitives: TaskId[];
  tacheLibre: string;
  collaborateurs: number;
  heuresParSemaine: number;
  semainesParAn: number;
  tauxHoraire: number;
  outils: ToolId[];
  outilsTexte: string;
  difficultes: PainId[];
  priorite: PriorityId;
  postes: "1-10" | "11-50" | "51+";
  objectif: "continuite" | "optimisation" | "partenariat";
  indicateurs: boolean;
  gouvernance: boolean;
  support: "aucun" | "interne" | "prestataire";
};

export const DEFAULT_ANSWERS: Answers = {
  secteur: "industrie",
  tailleEntreprise: "11-50",
  fonction: "direction",
  domaineChronophage: "emails",
  servicePrincipal: "operations",
  tachesRepetitives: ["tri_emails", "saisie_reporting"],
  tacheLibre: "",
  collaborateurs: 6,
  heuresParSemaine: 5,
  semainesParAn: 47,
  tauxHoraire: 45,
  outils: ["m365", "excel_sheets"],
  outilsTexte: "",
  difficultes: ["double_saisie", "delais_longs"],
  priorite: "temps_equipe",
  postes: "11-50",
  objectif: "continuite",
  indicateurs: false,
  gouvernance: false,
  support: "aucun",
};

export const WORKING_WEEKS_PER_YEAR = 47;
export const HOURS_PER_FTE_YEAR = 1607;
export const AXEM_EMAIL = "contact@axem-impact360.com";

/** Pack recommandé : la gouvernance mène à Strategic, le suivi d'indicateurs ou un fort potentiel d'optimisation à Performance, sinon Essential. */
export function recommendPack(a: Answers): PackId {
  if (a.gouvernance || a.objectif === "partenariat" || a.tailleEntreprise === "251+") return "strategic";
  const weeks = Math.min(52, Math.max(1, a.semainesParAn || WORKING_WEEKS_PER_YEAR));
  const annualHours = Math.max(1, a.collaborateurs) * Math.max(0.5, a.heuresParSemaine) * weeks;
  if (a.indicateurs || a.objectif === "optimisation" || a.priorite === "visibilite" || a.difficultes.includes("manque_kpi") || annualHours >= 1800) {
    return "performance";
  }
  return "essential";
}

export type ImpactScenario = {
  id: "prudent" | "realiste" | "ambitieux";
  label: string;
  tauxLiberation: number;
  heuresLiberees: number;
  etpEquivalents: number;
  economieAnnuelle: number;
};

export type EconomicImpact = {
  heuresAnnuelles: number;
  valeurTempsAnnuel: number;
  coutEstime: {
    miseEnPlace: number;
    accompagnementAnnuel: number;
    totalAn1: number;
  };
  scenarios: ImpactScenario[];
  roiPourcent: number;
  delaiRetourMois: number | null;
};

const BASE_COSTS: Record<PackId, { miseEnPlace: number; annuel: number }> = {
  essential: { miseEnPlace: 1500, annuel: 3600 },
  performance: { miseEnPlace: 3200, annuel: 6400 },
  strategic: { miseEnPlace: 5500, annuel: 12500 },
};

const SCALE_MULTIPLIER: Record<Answers["postes"], number> = {
  "1-10": 1,
  "11-50": 1.25,
  "51+": 1.5,
};

/** Estime le volume d'heures répétitives, la valeur mobilisée, 3 scénarios de gain, le coût indicatif et le ROI potentiel. */
export function calculateEconomicImpact(a: Answers, packId: PackId): EconomicImpact {
  const collaborateurs = Math.max(1, Math.round(a.collaborateurs));
  const heuresParSemaine = Math.max(0.5, a.heuresParSemaine);
  const semainesParAn = Math.min(52, Math.max(1, Math.round(a.semainesParAn || WORKING_WEEKS_PER_YEAR)));
  const tauxHoraire = Math.max(15, a.tauxHoraire);

  const heuresAnnuelles = Math.round(collaborateurs * heuresParSemaine * semainesParAn);
  const valeurTempsAnnuel = Math.round(heuresAnnuelles * tauxHoraire);

  const base = BASE_COSTS[packId];
  const scale = SCALE_MULTIPLIER[a.postes];
  const miseEnPlace = Math.round(base.miseEnPlace * scale);
  const accompagnementAnnuel = Math.round(base.annuel * scale);
  const totalAn1 = miseEnPlace + accompagnementAnnuel;

  const rates: { id: ImpactScenario["id"]; label: string; rate: number }[] = [
    { id: "prudent", label: "Prudent (30 %)", rate: 0.3 },
    { id: "realiste", label: "Réaliste (50 %)", rate: 0.5 },
    { id: "ambitieux", label: "Ambitieux (70 %)", rate: 0.7 },
  ];

  const scenarios: ImpactScenario[] = rates.map((s) => {
    const heuresLiberees = Math.round(heuresAnnuelles * s.rate);
    return {
      id: s.id,
      label: s.label,
      tauxLiberation: Math.round(s.rate * 100),
      heuresLiberees,
      etpEquivalents: Math.round((heuresLiberees / HOURS_PER_FTE_YEAR) * 100) / 100,
      economieAnnuelle: Math.round(heuresLiberees * tauxHoraire),
    };
  });

  const realiste = scenarios[1]!;
  const roiPourcent = totalAn1 > 0 ? Math.round(((realiste.economieAnnuelle - totalAn1) / totalAn1) * 100) : 0;
  const delaiRetourMois = realiste.economieAnnuelle > 0 ? Math.max(0.5, Math.round((totalAn1 / (realiste.economieAnnuelle / 12)) * 10) / 10) : null;

  return {
    heuresAnnuelles,
    valeurTempsAnnuel,
    coutEstime: { miseEnPlace, accompagnementAnnuel, totalAn1 },
    scenarios,
    roiPourcent,
    delaiRetourMois,
  };
}

export type UseCaseRecommendation = {
  id: string;
  titre: string;
  description: string;
  gainEstime: string;
  avant: string;
  apres: string;
};

export type KpiComparison = {
  indicateur: string;
  avant: string;
  cibleApres: string;
};

export type DiagnosticReport = {
  pack: (typeof PACKS)[number];
  scoreMaturationIA: number;
  impact: EconomicImpact;
  justifications: string[];
  useCases: UseCaseRecommendation[];
  kpisSuivi: KpiComparison[];
};

const TASK_USE_CASES: Record<TaskId, UseCaseRecommendation> = {
  saisie_reporting: {
    id: "auto_reporting",
    titre: "Collecte & consolidation automatisée des reportings",
    description: "Extraction automatique depuis vos tableurs, ERP/CRM et génération de tableaux de bord fiabilisés sans ressaisie.",
    gainEstime: "50 à 70 % du temps de préparation",
    avant: "Exports manuels et copier-coller hebdomadaires",
    apres: "Mise à jour planifiée + alertes d'écarts",
  },
  tri_emails: {
    id: "assistant_emails",
    titre: "Triage intelligent & pré-réponses e-mails",
    description: "Qualification automatique des messages entrants, routage vers le bon service et préparation de brouillons contextualisés.",
    gainEstime: "40 à 60 % du temps de tri",
    avant: "Boîte partagée saturée et délais variables",
    apres: "Classement instantané et réponses pré-rédigées",
  },
  devis_facturation: {
    id: "flux_facturation",
    titre: "Chaîne devis, facturation & relances assistée",
    description: "Pré-remplissage des devis/factures depuis le CRM ou les commandes, contrôle d'anomalies et relances automatisées.",
    gainEstime: "45 à 65 % sur l'administratif commercial",
    avant: "Saisie multiple entre CRM, PDF et compta",
    apres: "Synchronisation directe et zéro oubli de relance",
  },
  planification: {
    id: "orchestration_planning",
    titre: "Orchestration & rappels de coordination",
    description: "Synchronisation des tâches, échéances et notifications proactives entre vos équipes et outils.",
    gainEstime: "30 à 50 % de gain de coordination",
    avant: "Suivi dispersé et relances manuelles",
    apres: "Workflow centralisé et jalons automatiques",
  },
  redaction_cr: {
    id: "synthese_documents",
    titre: "Génération structurée de comptes rendus & dossiers",
    description: "Transformation automatique de notes, échanges ou réunions en comptes rendus et documents clients normés.",
    gainEstime: "55 à 75 % sur la rédaction",
    avant: "Rédaction manuelle après chaque échange",
    apres: "Synthèse structurée prête à valider en 2 min",
  },
  support_n1: {
    id: "copilot_support",
    titre: "Copilote support N1 & base de connaissances active",
    description: "Pré-qualification des tickets, suggestions de résolution sourcées et escalade contextualisée vers les experts.",
    gainEstime: "40 à 60 % des tickets N1 accélérés",
    avant: "Réponses répétitives et recherches manuelles",
    apres: "Résolution guidée et traçabilité complète",
  },
};

/** Construit l'analyse complète : pack Consolid3, score de potentiel IA, calculateur économique, justifications et cas d'usage. */
export function analyzeDiagnostic(a: Answers): DiagnosticReport {
  const packId = recommendPack(a);
  const pack = PACKS.find((p) => p.id === packId)!;
  const impact = calculateEconomicImpact(a, packId);

  const rawScore =
    35 +
    Math.min(20, Math.round(impact.heuresAnnuelles / 120)) +
    Math.min(18, a.tachesRepetitives.length * 4) +
    Math.min(15, a.difficultes.length * 3) +
    (a.indicateurs ? 6 : 0) +
    (a.gouvernance ? 6 : 0);
  const scoreMaturationIA = Math.min(98, Math.max(40, rawScore));

  const realiste = impact.scenarios[1]!;
  const toolLabels: string[] = a.outils.map((t) => TOOLS[t]);
  if (a.outilsTexte.trim()) toolLabels.push(a.outilsTexte.trim());
  const toolsText = toolLabels.length > 0 ? toolLabels.join(", ") : "vos outils actuels";
  const painsText = a.difficultes.length > 0 ? a.difficultes.map((d) => PAIN_POINTS[d].toLowerCase()).join(", ") : "la charge opérationnelle";

  const justifications: string[] = [
    `Contexte (${SECTORS[a.secteur]} · ${COMPANY_SIZES[a.tailleEntreprise]} · ${SERVICES[a.servicePrincipal]}) : ${impact.heuresAnnuelles.toLocaleString("fr-FR")} h/an mobilisées sur des tâches répétitives, soit ${impact.valeurTempsAnnuel.toLocaleString("fr-FR")} €/an de temps valorisé.`,
    `Domaine prioritaire (${TIME_LOSS_DOMAINS[a.domaineChronophage].title}) - Potentiel réaliste (50 %) : ${realiste.heuresLiberees.toLocaleString("fr-FR")} h/an libérables (~${realiste.economieAnnuelle.toLocaleString("fr-FR")} €/an), avec un ROI estimé à ${impact.roiPourcent}% sur le pack ${pack.name}.`,
    `Freins identifiés (${painsText}) sur votre environnement (${toolsText}) : priorité donnée à « ${PRIORITIES[a.priorite]} ».`,
    packId === "strategic"
      ? "Votre taille ou besoin de gouvernance et de comité de pilotage justifie AXEM STRATEGIC pour aligner feuille de route IA, sécurité et ROI."
      : packId === "performance"
        ? "Le volume d'automatisation et le besoin de suivi par indicateurs orientent vers AXEM PERFORMANCE pour mesurer l'adoption et les gains."
        : "Votre contexte privilégie une mise en place ciblée, sécurisée et continue avec AXEM ESSENTIAL.",
  ];

  const selectedTasks: TaskId[] = a.tachesRepetitives.length > 0 ? a.tachesRepetitives : ["saisie_reporting", "tri_emails", "redaction_cr"];
  const useCases = selectedTasks.slice(0, 4).map((t) => TASK_USE_CASES[t]);

  const kpisSuivi: KpiComparison[] = [
    {
      indicateur: "Temps hebdo sur tâches répétitives",
      avant: `${Math.round(a.collaborateurs * a.heuresParSemaine)} h / semaine`,
      cibleApres: `${Math.max(1, Math.round(a.collaborateurs * a.heuresParSemaine * 0.5))} h / semaine (-50 %)`,
    },
    {
      indicateur: "Capacité annuelle libérée (scénario réaliste)",
      avant: "0 h automatisée",
      cibleApres: `+${realiste.heuresLiberees.toLocaleString("fr-FR")} h / an (${realiste.etpEquivalents} ETP)`,
    },
    {
      indicateur: "Fiabilité & double saisie",
      avant: a.difficultes.includes("double_saisie") || a.difficultes.includes("erreurs_conformite") ? "Saisies manuelles exposées aux erreurs" : "Contrôles manuels ponctuels",
      cibleApres: "Contrôles automatisés et traçabilité bout en bout",
    },
    {
      indicateur: "Pilotage des gains",
      avant: a.indicateurs ? "Suivi partiel" : "Aucun tableau de bord ROI",
      cibleApres: "Revue périodique & suivi avant/après dans le portail",
    },
  ];

  return { pack, scoreMaturationIA, impact, justifications, useCases, kpisSuivi };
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
    `DESCRIPTION:Dossier ${params.referenceId} - ${params.nom} (${params.entreprise}) - Pack ${params.packName} - Canal : ${params.channel}`,
    `LOCATION:${params.channel}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
