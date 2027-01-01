import {
  COMPANY_SIZES,
  PAIN_POINTS,
  PRIORITIES,
  REPETITIVE_TASKS,
  ROLES,
  SECTORS,
  SERVICES,
  TIME_LOSS_DOMAINS,
  TOOLS,
  type Answers,
  type DiagnosticReport,
} from "./diagnostic";

export type PdfClientInfo = {
  referenceId?: string;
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

/** Construit une synthèse PDF tenant strictement sur UNE page A4 et retourne le document et sa chaîne base64. */
export async function generateDiagnosticPdf(answers: Answers, report: DiagnosticReport, client: PdfClientInfo) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const marginX = 14;
  const maxW = 182;
  let y = 14;

  const sectionTitle = (title: string) => {
    doc.setDrawColor(185, 155, 117);
    doc.line(marginX, y, marginX + maxW, y);
    y += 4.2;
    doc.setFontSize(9.5);
    doc.setTextColor(25, 28, 32);
    doc.text(title, marginX, y);
    y += 4.5;
    doc.setFontSize(8.2);
    doc.setTextColor(60, 62, 66);
  };

  const writeCompact = (items: string[], lineH = 3.9) => {
    for (const item of items) {
      const wrapped = doc.splitTextToSize(item || " ", maxW) as string[];
      for (const part of wrapped) {
        if (y > 282) break;
        doc.text(part, marginX, y);
        y += lineH;
      }
    }
  };

  // En-tête compacte
  doc.setFontSize(15);
  doc.setTextColor(18, 20, 24);
  doc.text("AXEM IMPACT -360", marginX, y);
  doc.setFontSize(8.5);
  doc.setTextColor(110, 110, 115);
  doc.text(`Éditée le ${new Date().toLocaleDateString("fr-FR")}`, marginX + maxW, y, { align: "right" });
  y += 5;

  doc.setFontSize(9.5);
  doc.setTextColor(138, 106, 68);
  doc.text(`Synthèse de diagnostic IA & ROI${client.referenceId ? ` - Réf. ${client.referenceId}` : ""}`, marginX, y);
  y += 5.5;

  // 1. Profil & Contexte
  sectionTitle("1. Profil entreprise & contexte opérationnel");
  const toolsSummary = [...answers.outils.map((t) => TOOLS[t]), ...(answers.outilsTexte.trim() ? [answers.outilsTexte.trim()] : [])].join(", ");
  writeCompact([
    `Client : ${client.nom || "-"} (${ROLES[answers.fonction]}) - ${client.entreprise || "-"} | ${client.email || "-"} | ${client.tel || "-"}`,
    `Secteur : ${SECTORS[answers.secteur]} | Taille : ${COMPANY_SIZES[answers.tailleEntreprise]} | Service : ${SERVICES[answers.servicePrincipal]}`,
    `Domaine clé : ${TIME_LOSS_DOMAINS[answers.domaineChronophage].title} | Charge : ${answers.collaborateurs} pers. x ${answers.heuresParSemaine} h/sem x ${answers.semainesParAn} sem (${answers.tauxHoraire} €/h)`,
    `Tâches : ${answers.tachesRepetitives.map((t) => REPETITIVE_TASKS[t]).join(", ") || "-"}${answers.tacheLibre ? ` (${answers.tacheLibre})` : ""}`,
    `Outils : ${toolsSummary || "-"} | Freins : ${answers.difficultes.map((d) => PAIN_POINTS[d]).join(", ") || "-"}`,
    `Priorité n°1 : ${PRIORITIES[answers.priorite]}${client.besoin ? ` | Note : ${client.besoin}` : ""}`,
  ]);
  y += 2;

  // 2. Impact économique (encadré synthétique)
  sectionTitle("2. Calculateur d'impact économique & ROI");
  const { impact } = report;
  doc.setFillColor(246, 244, 239);
  doc.roundedRect(marginX, y - 1, maxW, 13.5, 2, 2, "F");
  doc.setFontSize(8.5);
  doc.setTextColor(25, 28, 32);
  doc.text(
    `Volume annuel : ${impact.heuresAnnuelles.toLocaleString("fr-FR")} h/an   |   Valeur temps : ${impact.valeurTempsAnnuel.toLocaleString("fr-FR")} €/an   |   Budget An 1 (${report.pack.name}) : ${impact.coutEstime.totalAn1.toLocaleString("fr-FR")} €`,
    marginX + 3,
    y + 4,
  );
  doc.setTextColor(138, 106, 68);
  doc.text(
    `ROI potentiel (scénario réaliste 50 %) : ${impact.roiPourcent}%   |   Retour estimé : ${impact.delaiRetourMois ?? "-"} mois   |   Score IA : ${report.scoreMaturationIA}/100`,
    marginX + 3,
    y + 9.5,
  );
  y += 16;

  doc.setFontSize(8.2);
  doc.setTextColor(60, 62, 66);
  writeCompact(
    impact.scenarios.map(
      (s) => `- ${s.label} : ${s.heuresLiberees.toLocaleString("fr-FR")} h libérées/an (${s.etpEquivalents} ETP) - économie ${s.economieAnnuelle.toLocaleString("fr-FR")} €/an`,
    ),
  );
  y += 2;

  // 3. Recommandation Consolid3
  sectionTitle(`3. Recommandation : ${report.pack.name} (${report.pack.goal})`);
  writeCompact([report.pack.includes, ...report.justifications.slice(0, 3).map((j) => `- ${j}`)]);
  y += 2;

  // 4. Automatisations & Indicateurs Avant / Après
  sectionTitle("4. Pistes d'automatisation IA & indicateurs Avant / Après");
  writeCompact([
    ...report.useCases.slice(0, 3).map((u) => `- ${u.titre} (${u.gainEstime}) : ${u.description}`),
    ...report.kpisSuivi.slice(0, 4).map((k) => `- ${k.indicateur} : Avant [${k.avant}] -> Cible [${k.cibleApres}]`),
  ]);
  y += 2;

  // 5. Prochaine étape & pied de page
  sectionTitle("5. Prochaine étape & suivi AXEM IMPACT -360");
  if (client.modeConversion === "rdv" && client.date) {
    writeCompact([`Rendez-vous demandé : ${client.date} à ${client.creneau} (${client.canal}) - Contact : contact@axem-impact360.com`]);
  } else {
    writeCompact(["Synthèse transmise sans rendez-vous immédiat - Contact : contact@axem-impact360.com"]);
  }

  doc.setFontSize(7.5);
  doc.setTextColor(125, 125, 125);
  doc.text(
    "Estimation indicative basée sur les données déclarées. Page 1 / 1 - AXEM IMPACT -360",
    marginX,
    289,
  );

  const slug = (client.entreprise || "client").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
  const filename = `diagnostic-axem-${slug}.pdf`;
  const dataUri = doc.output("datauristring");
  const base64 = dataUri.split(",")[1] ?? "";

  return { doc, filename, base64 };
}
