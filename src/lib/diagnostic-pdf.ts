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

/** Construit une synthèse PDF structurée et lisible tenant strictement sur UNE page A4. */
export async function generateDiagnosticPdf(answers: Answers, report: DiagnosticReport, client: PdfClientInfo) {
  const JsPDF = await loadJsPdf();
  const doc = new JsPDF({ unit: "mm", format: "a4" });
  const pageW = 210;
  const marginX = 12;
  const maxW = pageW - marginX * 2; // 186 mm
  const colGap = 6;
  const halfW = (maxW - colGap) / 2; // 90 mm
  const maxY = 283;

  const today = new Date();
  const dateFr = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;
  const nomEntreprise = client.entreprise || answers.entrepriseNom || "Entreprise";

  // Bandeau d'en-tête anthracite + filet doré
  doc.setFillColor(18, 21, 26);
  doc.rect(0, 0, pageW, 24, "F");
  doc.setFillColor(185, 155, 117);
  doc.rect(0, 24, pageW, 0.9, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(245, 241, 234);
  doc.text("AXEM IMPACT-360", marginX, 10.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(217, 184, 140);
  doc.text(
    sanitizePdfText(`SYNTHÈSE DE DIAGNOSTIC IA & ROI${client.referenceId ? `  |  RÉF. ${client.referenceId}` : ""}`),
    marginX,
    17,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(200, 196, 188);
  doc.text(sanitizePdfText(`Éditée le ${dateFr}`), pageW - marginX, 10.5, { align: "right" });
  doc.text(sanitizePdfText(`Fiabilité : ${report.indiceFiabilite.niveau}`), pageW - marginX, 17, { align: "right" });

  let y = 30.5;

  const sectionHeader = (num: string, title: string) => {
    doc.setFillColor(243, 239, 232);
    doc.roundedRect(marginX, y, maxW, 6.2, 1, 1, "F");
    doc.setFillColor(185, 155, 117);
    doc.rect(marginX, y, 2.2, 6.2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.6);
    doc.setTextColor(22, 24, 28);
    doc.text(sanitizePdfText(`${num}  ${title}`), marginX + 4.5, y + 4.3);
    y += 8.5;
  };

  // 1. Profil entreprise & périmètre (2 colonnes structurées)
  sectionHeader("01", "PROFIL ENTREPRISE & PÉRIMÈTRE ANALYSÉ");
  const toolsSummary = [
    ...answers.outils.map((t) => TOOLS[t]).filter(Boolean),
    ...(answers.outilsTexte.trim() ? [answers.outilsTexte.trim()] : []),
  ].join(", ");
  const diffsSummary = answers.difficultes.map((d) => OPERATIONAL_DIFFICULTIES[d]).filter(Boolean).join(", ");
  const objText =
    answers.objectifs
      .map((o) => OBJECTIVES[o])
      .filter(Boolean)
      .slice(0, 3)
      .join(", ") ||
    OBJECTIVES[answers.priorite] ||
    "-";

  const leftCol = [
    `Entreprise : ${nomEntreprise}`,
    `Interlocuteur : ${client.nom || "-"} (${ROLES[answers.fonction] ?? "-"})`,
    `Contact : ${client.email || "-"} | ${client.tel || "-"}`,
    `Secteur & taille : ${SECTORS[answers.secteur] ?? "-"} (${COMPANY_SIZES[answers.tailleEntreprise] ?? "-"})`,
  ];
  const rightCol = [
    `Service clé : ${SERVICES[answers.servicePrincipal] ?? "-"}`,
    `Objectifs : ${objText}`,
    `Outils : ${toolsSummary || "-"}`,
    `Freins : ${diffsSummary || "-"}`,
  ];

  let yL = y;
  let yR = y;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.6);
  doc.setTextColor(45, 48, 54);
  for (const line of leftCol) {
    for (const part of doc.splitTextToSize(sanitizePdfText(line), halfW) as string[]) {
      doc.text(part, marginX, yL);
      yL += 3.5;
    }
  }
  for (const line of rightCol) {
    for (const part of doc.splitTextToSize(sanitizePdfText(line), halfW) as string[]) {
      doc.text(part, marginX + halfW + colGap, yR);
      yR += 3.5;
    }
  }
  y = Math.max(yL, yR) + 2;

  // 2. Synthèse chiffrée & Scénarios réalistes
  sectionHeader("02", "TEMPS ACTUEL MOBILISÉ, CAPACITÉ RÉCUPÉRABLE & ROI");
  const { impact } = report;
  const cardW = (maxW - 8) / 3;
  const cards = [
    {
      label: "TEMPS MOBILISÉ (H0)",
      value: `${fmtPdfInt(impact.heuresAnnuelles)} h/an`,
      sub: `${impact.collaborateursConcernes} pers. | ${impact.tempsMoyenParCollaborateur} h/pers.`,
    },
    {
      label: "VALEUR THÉORIQUE DU TEMPS",
      value: `${fmtPdfInt(impact.valeurTempsAnnuel)} €/an`,
      sub: "Valorisation non assimilable à du cash direct",
    },
    {
      label: `FORMULE ${report.pack.shortName}`,
      value: impact.roiPourcent !== null ? `ROI ${impact.roiPourcent}% (An 1)` : `Score ${report.scoreMaturationIA}/100`,
      sub: impact.roiPourcent !== null ? `Retour mois ${impact.delaiRetourMois ?? ">60"}` : "Chiffrage requis pour ROI",
    },
  ];
  cards.forEach((c, idx) => {
    const cx = marginX + idx * (cardW + 4);
    doc.setFillColor(248, 246, 241);
    doc.setDrawColor(215, 204, 186);
    doc.setLineWidth(0.25);
    doc.roundedRect(cx, y, cardW, 14.5, 1.5, 1.5, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.6);
    doc.setTextColor(138, 106, 68);
    doc.text(sanitizePdfText(c.label), cx + 2.8, y + 4);
    doc.setFontSize(9.8);
    doc.setTextColor(18, 21, 26);
    doc.text(sanitizePdfText(c.value), cx + 2.8, y + 8.9);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(80, 84, 90);
    doc.text(sanitizePdfText(c.sub).slice(0, 44), cx + 2.8, y + 12.6);
  });
  y += 17;

  // Tableau des 3 scénarios
  const colX = [marginX + 2, marginX + 54, marginX + 104, marginX + 144];
  doc.setFillColor(235, 231, 223);
  doc.rect(marginX, y, maxW, 5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.1);
  doc.setTextColor(30, 32, 36);
  doc.text("Scénario", colX[0]!, y + 3.5);
  doc.text("Capacité libérée", colX[1]!, y + 3.5);
  doc.text("Équiv. ETP", colX[2]!, y + 3.5);
  doc.text("Valeur capacité", colX[3]!, y + 3.5);
  y += 5.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.3);
  for (const s of impact.scenarios) {
    doc.setTextColor(35, 38, 42);
    doc.text(sanitizePdfText(s.label), colX[0]!, y + 3.3);
    doc.text(sanitizePdfText(`${fmtPdfInt(s.heuresLiberees)} h/an (-${s.tempsResiduelEtExceptions} h résiduel)`), colX[1]!, y + 3.3);
    doc.text(sanitizePdfText(`${s.etpEquivalents} ETP`), colX[2]!, y + 3.3);
    doc.text(sanitizePdfText(`${fmtPdfInt(s.valeurCapaciteLiberee)} €/an`), colX[3]!, y + 3.3);
    doc.setDrawColor(230, 226, 218);
    doc.line(marginX, y + 4.7, marginX + maxW, y + 4.7);
    y += 5.1;
  }
  doc.setFont("helvetica", "italic");
  doc.setFontSize(6.9);
  doc.setTextColor(120, 92, 58);
  for (const p of doc.splitTextToSize(sanitizePdfText(`Statut économique : ${impact.roiStatutMessage}`), maxW) as string[]) {
    doc.text(p, marginX, y + 2.8);
    y += 3.3;
  }
  y += 2.5;

  // 3. Opportunités identifiées & priorisation
  sectionHeader("03", "OPPORTUNITÉS IDENTIFIÉES & RECOMMANDATIONS AXEM");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(25, 28, 32);
  for (const line of doc.splitTextToSize(sanitizePdfText(`Formule ${report.pack.name} (${report.pack.goal}) : ${report.pack.includes}`), maxW) as string[]) {
    if (y > maxY - 20) break;
    doc.text(line, marginX, y);
    y += 3.5;
  }
  y += 0.8;

  for (const t of report.taskEvaluations.slice(0, 3)) {
    if (y > maxY - 18) break;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.4);
    doc.setTextColor(138, 106, 68);
    const title = sanitizePdfText(`[${t.prioriteNiveau}] ${t.taskName} (${fmtPdfInt(t.heuresAnnuelles)} h/an) - ${t.categorie}`);
    for (const part of doc.splitTextToSize(title, maxW) as string[]) {
      doc.text(part, marginX, y);
      y += 3.3;
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(58, 60, 66);
    const detail = sanitizePdfText(`${t.technologie} : ${t.solutionEnvisagee} Contrôle : ${t.validationHumaineTexte}`);
    for (const part of doc.splitTextToSize(detail, maxW - 3) as string[]) {
      if (y > maxY - 15) break;
      doc.text(part, marginX + 3, y);
      y += 3.2;
    }
    y += 0.8;
  }
  y += 1.2;

  // 4. Indicateurs Avant / Après
  sectionHeader("04", "INDICATEURS DE SUIVI AVANT / APRÈS");
  const kCol = [marginX + 2, marginX + 68, marginX + 124];
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(35, 38, 42);
  doc.text("Indicateur", kCol[0]!, y);
  doc.text("Situation initiale", kCol[1]!, y);
  doc.text("Objectif cible AXEM", kCol[2]!, y);
  y += 3.6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  for (const k of report.kpisSuivi.slice(0, 4)) {
    if (y > maxY - 16) break;
    doc.setTextColor(40, 42, 46);
    doc.text(sanitizePdfText(k.indicateur).slice(0, 40), kCol[0]!, y);
    doc.setTextColor(80, 82, 86);
    doc.text(sanitizePdfText(k.valeurInitiale).slice(0, 32), kCol[1]!, y);
    doc.setTextColor(138, 106, 68);
    doc.text(sanitizePdfText(k.objectif).slice(0, 36), kCol[2]!, y);
    y += 3.7;
  }
  y += 2;

  // 5. Feuille de route, limites & prochaine étape
  if (y < maxY - 14) {
    sectionHeader("05", "FEUILLE DE ROUTE, LIMITES & PROCHAINE ÉTAPE");
    const rdvLine =
      client.modeConversion === "rdv" && client.date
        ? `Rendez-vous demandé : ${client.date} à ${client.creneau} (${client.canal}) | contact@axem-impact360.com`
        : "Synthèse transmise | Prise de rendez-vous libre (30 min) : cal.com/clement-predo-pwh2dk/echange-30min";
    const footerNotes = [
      "1. Cadrage sur 20-30 dossiers réels & vérification données  ->  2. Prototype Priorité 1 avec contrôle humain  ->  3. Mesure J+30.",
      `Limites : ${report.indiceFiabilite.raison}${report.alertesCoherence[0] ? ` (${report.alertesCoherence[0]})` : ""}`,
      rdvLine,
    ];
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.1);
    doc.setTextColor(55, 58, 64);
    for (const line of footerNotes) {
      for (const part of doc.splitTextToSize(sanitizePdfText(line), maxW) as string[]) {
        if (y > maxY) break;
        doc.text(part, marginX, y);
        y += 3.3;
      }
    }
  }

  // Pied de page garanti page 1
  doc.setDrawColor(215, 204, 186);
  doc.line(marginX, 285.5, pageW - marginX, 285.5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.9);
  doc.setTextColor(115, 118, 124);
  doc.text(
    sanitizePdfText("Estimation indicative basée sur les données et hypothèses déclarées - Document non contractuel - Page 1 / 1 - AXEM IMPACT-360"),
    marginX,
    289.2,
  );

  const slug = (nomEntreprise !== "-" ? nomEntreprise : "client").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  const filename = `diagnostic-axem-${slug || "client"}.pdf`;
  const dataUri = doc.output("datauristring");
  const base64 = dataUri.split(",")[1] ?? "";
  const blob = doc.output("blob");

  return { doc, blob, filename, base64 };
}
