import { describe, expect, it } from "vitest";
import {
  DEFAULT_ANSWERS,
  analyzeDiagnostic,
  buildCalendarIcs,
  calculateEconomicImpact,
  recommendPack,
  type Answers,
} from "@/lib/diagnostic";
import { generateDiagnosticPdf } from "@/lib/diagnostic-pdf";

const base: Answers = { ...DEFAULT_ANSWERS, collaborateurs: 2, heuresParSemaine: 4 };

describe("recommendPack", () => {
  it("continuité seule avec volume modéré → Essential", () => {
    expect(recommendPack(base)).toBe("essential");
  });

  it("suivi d'indicateurs → Performance", () => {
    expect(recommendPack({ ...base, indicateurs: true })).toBe("performance");
  });

  it("gouvernance et comité de pilotage → Strategic", () => {
    expect(recommendPack({ ...base, indicateurs: true, gouvernance: true })).toBe("strategic");
  });

  it("fort volume annuel → Performance", () => {
    expect(recommendPack({ ...base, collaborateurs: 12, heuresParSemaine: 5 })).toBe("performance");
  });
});

describe("calculateEconomicImpact & analyzeDiagnostic", () => {
  it("calcule les heures annuelles, la valeur et les 3 scénarios (y compris semainesParAn personnalisé)", () => {
    const impact = calculateEconomicImpact({ ...base, collaborateurs: 21, heuresParSemaine: 2, semainesParAn: 45, tauxHoraire: 15 }, "performance");
    expect(impact.heuresAnnuelles).toBe(1890);
    expect(impact.valeurTempsAnnuel).toBe(28350);
    expect(impact.scenarios).toHaveLength(3);
    expect(impact.scenarios[1]!.heuresLiberees).toBe(Math.round(impact.heuresAnnuelles * 0.5));
    expect(impact.roiPourcent).toBeGreaterThan(0);
  });

  it("génère des justifications P0, cas d'usage et KPIs avant/après", () => {
    const report = analyzeDiagnostic({
      ...DEFAULT_ANSWERS,
      secteur: "industrie",
      tailleEntreprise: "51-250",
      outilsTexte: "SAP, Outlook",
      tachesRepetitives: ["devis_facturation", "support_n1"],
    });
    expect(report.justifications.length).toBeGreaterThanOrEqual(4);
    expect(report.justifications[0]).toContain("Industrie");
    expect(report.justifications[2]).toContain("SAP, Outlook");
    expect(report.useCases.map((u) => u.id)).toEqual(["flux_facturation", "copilot_support"]);
    expect(report.kpisSuivi).toHaveLength(4);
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
    expect(ics).toContain("AxemDemo");
  });

  it("génère une synthèse PDF tenant sur exactement 1 page", async () => {
    const a: Answers = {
      ...DEFAULT_ANSWERS,
      tachesRepetitives: ["saisie_reporting", "tri_emails", "devis_facturation", "redaction_cr"],
      difficultes: ["double_saisie", "delais_longs", "perte_info", "erreurs_conformite"],
    };
    const report = analyzeDiagnostic(a);
    const { doc, base64 } = await generateDiagnosticPdf(a, report, {
      referenceId: "AXEM-TEST-01",
      nom: "Claire Martin",
      entreprise: "Axem",
      email: "claire@axem.fr",
      tel: "0600000000",
      modeConversion: "rdv",
      date: "2027-01-20",
      creneau: "10:30",
      canal: "Visioconférence",
      besoin: "Automatiser la consolidation des reportings et le tri des e-mails.",
    });
    expect(doc.getNumberOfPages()).toBe(1);
    expect(base64.length).toBeGreaterThan(100);
  });
});
