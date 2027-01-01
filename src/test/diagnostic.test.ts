import { describe, expect, it } from "vitest";
import {
  DEFAULT_ANSWERS,
  DEFAULT_PROCESS_TASKS,
  analyzeDiagnostic,
  buildCalendarIcs,
  calculateDetailedTaskHours,
  calculateEconomicImpact,
  convertOccurrencesToAnnual,
  evaluateTaskAutomatability,
  recommendPack,
  type Answers,
} from "@/lib/diagnostic";
import { fmtPdfInt, generateDiagnosticPdf, sanitizePdfText } from "@/lib/diagnostic-pdf";

const base: Answers = { ...DEFAULT_ANSWERS, collaborateurs: 2, heuresParSemaine: 4 };

describe("recommendPack", () => {
  it("volume modéré sans indicateurs ni gouvernance -> Essentiel", () => {
    expect(recommendPack(base)).toBe("essentiel");
  });

  it("suivi d'indicateurs ou fort volume -> Performance", () => {
    expect(recommendPack({ ...base, indicateurs: true })).toBe("performance");
    expect(recommendPack({ ...base, collaborateurs: 21, heuresParSemaine: 2, semainesParAn: 45 })).toBe("performance");
  });

  it("gouvernance ou ETI -> Partenaire", () => {
    expect(recommendPack({ ...base, indicateurs: true, gouvernance: true })).toBe("partenaire");
    expect(recommendPack({ ...base, tailleEntreprise: "251+" })).toBe("partenaire");
  });
});

describe("conversions de périodes & contrôle du modèle 21 x 2 x 45 x 15", () => {
  it("convertit correctement jour / semaine / mois en volume annuel sans mélanger les unités", () => {
    expect(convertOccurrencesToAnnual(4, "jour", 45)).toBe(900);
    expect(convertOccurrencesToAnnual(2, "semaine", 45)).toBe(90);
    expect(convertOccurrencesToAnnual(10, "mois", 45)).toBe(120);
  });

  it("évite le double comptage lorsque volumeParCollaborateur est faux", () => {
    const task = { ...DEFAULT_PROCESS_TASKS[0]!, collaborateursImpliques: 5, occurrences: 10, periode: "semaine" as const, dureeMinutes: 60, tempsPreparationMin: 0, tempsVerificationMin: 0, ressaisiesManuelles: 0, erreursMois: 0, tempsCorrectionMin: 0 };
    const shared = calculateDetailedTaskHours({ ...task, volumeParCollaborateur: false }, 45);
    const perPerson = calculateDetailedTaskHours({ ...task, volumeParCollaborateur: true }, 45);
    expect(shared.heuresAnnuellesH0).toBe(450);
    expect(perPerson.heuresAnnuellesH0).toBe(2250);
  });

  it("vérifie le cas de contrôle exact : 21 collaborateurs x 2h x 45 semaines x 15 € = 1890 h / 28 350 €", () => {
    const impact = calculateEconomicImpact({
      ...base,
      collaborateurs: 21,
      heuresParSemaine: 2,
      semainesParAn: 45,
      tauxHoraire: 15,
    });
    expect(impact.heuresAnnuelles).toBe(1890);
    expect(impact.valeurTempsAnnuel).toBe(28350);
    expect(impact.scenarios).toHaveLength(3);
    // Sans chiffrage de projet, le ROI n'est pas inventé
    expect(impact.roiPourcent).toBeNull();
    expect(impact.roiStatutMessage).toBe("ROI non calculable à ce stade : un chiffrage du projet est nécessaire.");
  });

  it("sépare capacité récupérée et économies de trésorerie lorsque les coûts sont saisis sans bénéfices démontrés", () => {
    const impact = calculateEconomicImpact({
      ...base,
      coutsProjet: { ...base.coutsProjet, coutsConnus: true, auditCadrage: 2000, developpementConfig: 4000, licencesAnnuelles: 1200 },
      beneficesMonetisables: { ...base.beneficesMonetisables, beneficesDemontres: false },
    });
    expect(impact.coutEstime.totalAn1).toBe(7200);
    expect(impact.roiPourcent).toBeNull();
    expect(impact.roiStatutMessage).toBe("Valeur de capacité estimée, mais économies de trésorerie non démontrées.");
  });

  it("calcule le ROI et le délai de retour quand coûts et bénéfices monétisables sont documentés", () => {
    const impact = calculateEconomicImpact({
      ...base,
      coutsProjet: { ...base.coutsProjet, coutsConnus: true, auditCadrage: 1500, developpementConfig: 3500, licencesAnnuelles: 1000 },
      beneficesMonetisables: {
        ...base.beneficesMonetisables,
        beneficesDemontres: true,
        heuresSuppEviteesEurAn: 6000,
        sousTraitanceReduiteEurAn: 6000,
        facteurMonteeEnChargeAn1: 0.75,
      },
    });
    // 12000 * 0.75 = 9000 vs cout An1 6000 -> +50% ROI
    expect(impact.roiPourcent).toBe(50);
    expect(impact.delaiRetourMois).not.toBeNull();
  });
});

describe("evaluateTaskAutomatability & analyzeDiagnostic", () => {
  it("exige une optimisation préalable si données insuffisantes ou règles non documentées", () => {
    const ev = evaluateTaskAutomatability({ ...DEFAULT_PROCESS_TASKS[0]!, qualiteDonnees: "insuffisante" }, 45);
    expect(ev.categorie).toBe("Processus à optimiser avant automatisation");
    expect(ev.prioriteNiveau).toBe("Priorité 3");
  });

  it("génère le rapport structuré en 7 sections et les alertes de cohérence", () => {
    const report = analyzeDiagnostic({
      ...DEFAULT_ANSWERS,
      entrepriseNom: "Menuiserie Test",
      collaborateursTotal: 10,
      collaborateurs: 15,
    });
    expect(report.rapportSections).toHaveLength(7);
    expect(report.alertesCoherence.some((m) => m.includes("effectif total"))).toBe(true);
    expect(report.kpisSuivi).toHaveLength(4);
  });
});

describe("PDF 1 page & encodage WinAnsi", () => {
  it("formate les milliers avec espace ASCII standard et nettoie les tirets longs / espaces insécables", () => {
    expect(fmtPdfInt(28350)).toBe("28 350");
    expect(sanitizePdfText("1\u202F890 h — Prévu → 50 %")).toBe("1 890 h - Prévu -> 50 %");
  });

  it("génère une synthèse PDF tenant sur exactement 1 page", async () => {
    const a: Answers = {
      ...DEFAULT_ANSWERS,
      entrepriseNom: "Menuiserie Lambert",
      tachesRepetitives: ["saisie_reporting", "tri_emails", "devis_facturation", "redaction_cr"],
      difficultes: ["double_saisie", "retards_traitement", "infos_dispersees", "erreurs_saisie"],
    };
    const report = analyzeDiagnostic(a);
    const { doc, blob, base64 } = await generateDiagnosticPdf(a, report, {
      referenceId: "AXEM-TEST-01",
      nom: "Claire Martin",
      entreprise: "Menuiserie Lambert",
      email: "claire@lambert.fr",
      tel: "0600000000",
      modeConversion: "rdv",
      date: "2027-01-20",
      creneau: "10:30",
      canal: "Visioconférence",
      besoin: "Automatiser la consolidation des reportings et le tri des e-mails.",
    });
    expect(doc.getNumberOfPages()).toBe(1);
    expect(blob.size).toBeGreaterThan(500);
    expect(base64.length).toBeGreaterThan(100);
  });

  it("génère un fichier iCalendar (.ics) valide", () => {
    const ics = buildCalendarIcs({
      referenceId: "AXEM-20270101-ABCD",
      date: "2027-01-15",
      slot: "10:30",
      channel: "Visioconférence",
      nom: "Claire Martin",
      entreprise: "AxemDemo",
      packName: "AXEM PERFORMANCE",
    });
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("UID:AXEM-20270101-ABCD@axem-impact360.com");
  });
});
