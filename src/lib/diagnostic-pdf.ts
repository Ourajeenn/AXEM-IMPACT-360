import {
  COMPANY_SIZES,
  OBJECTIVES,
  OPERATIONAL_DIFFICULTIES,
  ROLES,
  SECTORS,
  SERVICES,
  TOOLS,
  type Answers,
  type DiagnosticReport,
} from "./diagnostic";

export type PdfClientInfo = {
  referenceId?: string | undefined;
  nom: string;
  entreprise: string;
  email: string;
  tel: string;
  modeConversion: "synthese" | "rdv";
  date: string;
  creneau: string;
  canal: string;
  besoin: string;
};

/** Formate un entier avec espace ASCII standard (évite \u202F de fr-FR qui s'affiche en '/' sous jsPDF Helvetica). */
export function fmtPdfInt(n: number): string {
  const s = String(Math.round(n));
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** Normalise le texte pour l'encodage WinAnsi de Helvetica dans jsPDF (aucun '/' ni caractère manquant). */
export function sanitizePdfText(input: unknown): string {
  const str = typeof input === "string" ? input : String(input ?? "");
  return str
    .replace(/[\u202F\u00A0\u2009]/g, " ")
    .replace(/[—–]/g, "-")
    .replace(/→/g, "->")
    .replace(/[’‘]/g, "'")
    .replace(/[«»]/g, '"')
    .replace(/·/g, "|")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/×/g, "x")
    .replace(/…/g, "...")
    .replace(/\s+/g, " ")
    .trim();
}

let cachedJsPdfCtor: (typeof import("jspdf"))["jsPDF"] | null = null;

/** Précharge jsPDF afin que le clic utilisateur reste dans la même fenêtre d'activation navigateur. */
export async function loadJsPdf(): Promise<(typeof import("jspdf"))["jsPDF"]> {
  if (cachedJsPdfCtor) return cachedJsPdfCtor;
  const mod = (await import("jspdf")) as unknown as {
    jsPDF?: (typeof import("jspdf"))["jsPDF"];
    default?: ((typeof import("jspdf"))["jsPDF"]) & { jsPDF?: (typeof import("jspdf"))["jsPDF"] };
  };
  const ctor = mod.jsPDF ?? mod.default?.jsPDF ?? mod.default;
  if (typeof ctor !== "function") {
    throw new Error("Constructeur jsPDF introuvable.");
  }
  cachedJsPdfCtor = ctor;
  return ctor;
}

/** Construit une synthèse PDF harmonisée tenant strictement sur UNE page A4 sans coupure de texte. */
export async function generateDiagnosticPdf(answers: Answers, report: DiagnosticReport, client: PdfClientInfo) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: "mm", format: "a4" });
  const marginX = 14;
  const maxW = 182;
  const maxY = 283;
  let y = 13;

  const sectionTitle = (title: string) => {
    if (y > maxY - 8) return;
    doc.setDrawColor(185, 155, 117);
    doc.setLineWidth(0.25);
    doc.line(marginX, y, marginX + maxW, y);
    y += 3.8;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.8);
    doc.setTextColor(22, 24, 28);
    doc.text(sanitizePdfText(title), marginX, y);
    y += 3.8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(58, 60, 66);
  };

  const writeLines = (items: string[], lineH = 3.4, indent = 0) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(58, 60, 66);
    for (const raw of items) {
      const clean = sanitizePdfText(raw);
      if (!clean) continue;
      const wrapped = doc.splitTextToSize(clean, maxW - indent) as string[];
      for (const part of wrapped) {
        if (y > maxY) return;
        doc.text(part, marginX + indent, y);
        y += lineH;
      }
    }
  };

  // En-tête harmonisée
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(18, 20, 24);
  doc.text("AXEM IMPACT-360", marginX, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(105, 108, 114);
  const today = new Date();
  const dateFr = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;
  doc.text(sanitizePdfText(`Éditée le ${dateFr}`), marginX + maxW, y, { align: "right" });
  y += 4.3;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.8);
  doc.setTextColor(138, 106, 68);
  doc.text(
    sanitizePdfText(`Synthèse de diagnostic IA & ROI${client.referenceId ? ` - Réf. ${client.referenceId}` : ""}`),
    marginX,
    y,
  );
  y += 4.5;

  // 1. Profil de l'entreprise
  sectionTitle("1. Profil de l'entreprise");
  const nomEntreprise = client.entreprise || answers.entrepriseNom || "-";
  const objText =
    answers.objectifs
      .map((o) => OBJECTIVES[o])
      .filter(Boolean)
      .join(", ") ||
    OBJECTIVES[answers.priorite] ||
    "-";
  writeLines([
    `Client : ${client.nom || "-"} (${ROLES[answers.fonction] ?? "-"}) - ${nomEntreprise} | ${client.email || "-"} | ${client.tel || "-"}`,
    `Secteur : ${SECTORS[answers.secteur] ?? "-"} | Taille : ${COMPANY_SIZES[answers.tailleEntreprise] ?? "-"} | Service clé : ${SERVICES[answers.servicePrincipal] ?? "-"}`,
    `Objectifs recherchés : ${objText}`,
  ]);
  y += 1.2;

  // 2. Situation actuelle
  sectionTitle("2. Situation actuelle & processus analysés");
  const toolsSummary = [...answers.outils.map((t) => TOOLS[t]).filter(Boolean), ...(answers.outilsTexte.trim() ? [answers.outilsTexte.trim()] : [])].join(", ");
  const diffsSummary = answers.difficultes.map((d) => OPERATIONAL_DIFFICULTIES[d]).filter(Boolean).join(", ");
  writeLines([
    `Périmètre : ${report.impact.collaborateursConcernes} collaborateur(s) concernés | Temps annuel actuel (H0) : ${fmtPdfInt(report.impact.heuresAnnuelles)} h/an (${report.impact.tempsMoyenParCollaborateur} h/pers)`,
    `Outils : ${toolsSummary || "-"} | Difficultés : ${diffsSummary || "-"}${client.besoin ? ` | Note : ${client.besoin}` : ""}`,
  ]);
  y += 1.2;

  // 3. Opportunités identifiées
  sectionTitle("3. Opportunités identifiées & priorisation");
  writeLines(
    report.taskEvaluations.slice(0, 3).map(
      (t) => `- [${t.prioriteNiveau}] ${t.taskName} (${fmtPdfInt(t.heuresAnnuelles)} h/an) : ${t.categorie} - ${t.technologie}`,
    ),
  );
  y += 1.2;

  // 4. Analyse économique & ROI réaliste (encadré sans débordement)
  sectionTitle("4. Analyse économique, capacité libérable & ROI");
  const { impact } = report;
  const line1 = sanitizePdfText(
    `Temps mobilisé : ${fmtPdfInt(impact.heuresAnnuelles)} h/an | Valeur théorique : ${fmtPdfInt(impact.valeurTempsAnnuel)} €/an | Coûts An 1 : ${impact.coutEstime.coutsConnus ? `${fmtPdfInt(impact.coutEstime.totalAn1)} €` : "À chiffrer"}`,
  );
  const line2 = sanitizePdfText(
    impact.roiPourcent !== null
      ? `ROI prévisionnel An 1 : ${impact.roiPourcent}% | Retour : ${impact.delaiRetourMois ?? "> 60"} mois | Score IA : ${report.scoreMaturationIA}/100`
      : `${impact.roiStatutMessage} | Score IA : ${report.scoreMaturationIA}/100`,
  );
  const boxLines1 = doc.splitTextToSize(line1, maxW - 6) as string[];
  const boxLines2 = doc.splitTextToSize(line2, maxW - 6) as string[];
  const boxH = (boxLines1.length + boxLines2.length) * 3.8 + 4.2;

  doc.setFillColor(246, 244, 239);
  doc.roundedRect(marginX, y - 0.8, maxW, boxH, 1.5, 1.5, "F");
  let boxY = y + 3;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.8);
  doc.setTextColor(25, 28, 32);
  for (const l of boxLines1) {
    doc.text(l, marginX + 3, boxY);
    boxY += 3.8;
  }
  doc.setFont("helvetica", "normal");
  doc.setTextColor(138, 106, 68);
  for (const l of boxLines2) {
    doc.text(l, marginX + 3, boxY);
    boxY += 3.8;
  }
  y += boxH + 1.5;

  writeLines([
    impact.noteValorisation,
    ...impact.scenarios.map(
      (s) => `- ${s.label} : ${fmtPdfInt(s.heuresLiberees)} h/an récupérables (${s.etpEquivalents} ETP) - valeur capacité ${fmtPdfInt(s.valeurCapaciteLiberee)} €/an`,
    ),
  ]);
  y += 1.2;

  // 5. Recommandations AXEM & KPIs Avant / Après
  sectionTitle(`5. Recommandations AXEM : ${report.pack.name} (${report.pack.goal})`);
  writeLines([
    report.pack.includes,
    ...report.taskEvaluations.slice(0, 2).map((t) => `- ${t.taskName} : ${t.solutionEnvisagee} (${t.validationHumaineTexte})`),
    ...report.kpisSuivi.slice(0, 3).map((k) => `- KPI ${k.indicateur} : Initial [${k.valeurInitiale}] -> Objectif [${k.objectif}]`),
  ]);
  y += 1.2;

  // 6. Feuille de route & Limites
  sectionTitle("6. Feuille de route, limites & prochaine étape");
  const rdvLine =
    client.modeConversion === "rdv" && client.date
      ? `Rendez-vous demandé : ${client.date} à ${client.creneau} (${client.canal}) - Contact : contact@axem-impact360.com`
      : "Synthèse transmise sans rendez-vous immédiat - Prise de RDV libre sur cal.com/clement-predo-pwh2dk/echange-30min";
  writeLines([
    "Feuille de route : 1. Cadrage sur 20-30 dossiers réels -> 2. Prototype Priorité 1 avec contrôle humain -> 3. Mesure J+30 & formation.",
    `Fiabilité : ${report.indiceFiabilite.niveau} (${report.indiceFiabilite.raison})${report.alertesCoherence[0] ? ` | Point de vigilance : ${report.alertesCoherence[0]}` : ""}`,
    rdvLine,
  ]);

  // Pied de page garanti page 1
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(125, 128, 132);
  doc.text(
    sanitizePdfText("Estimation indicative basée sur les données et hypothèses déclarées - Page 1 / 1 - AXEM IMPACT-360"),
    marginX,
    289,
  );

  const slug = (nomEntreprise !== "-" ? nomEntreprise : "client").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  const filename = `diagnostic-axem-${slug || "client"}.pdf`;
  const dataUri = doc.output("datauristring");
  const base64 = dataUri.split(",")[1] ?? "";
  const blob = doc.output("blob");

  return { doc, blob, filename, base64 };
}
