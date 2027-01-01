import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, FileText, Mail, BarChart3, Users, Plus } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { SiteShell } from "@/components/SiteShell";
import {
  AXEM_EMAIL,
  COMPANY_SIZES,
  DEFAULT_ANSWERS,
  PAIN_POINTS,
  PRIORITIES,
  REPETITIVE_TASKS,
  ROLES,
  SECTORS,
  SERVICES,
  TIME_LOSS_DOMAINS,
  TOOLS,
  analyzeDiagnostic,
  buildCalendarIcs,
  type Answers,
  type CompanySizeId,
  type PainId,
  type PriorityId,
  type RoleId,
  type SectorId,
  type ServiceId,
  type TaskId,
  type TimeLossDomainId,
  type ToolId,
} from "@/lib/diagnostic";
import { generateDiagnosticPdf } from "@/lib/diagnostic-pdf";
import { saveDiagnosticRecord } from "@/lib/portal-store";

export const Route = createFileRoute("/diagnostic")({
  head: () => ({
    meta: [
      { title: "Diagnostic IA & ROI - AXEM IMPACT-360" },
      { name: "description", content: "Diagnostic initial en 4 étapes : secteur, taille, outils, tâches répétitives, calculateur d'impact économique, synthèse PDF et prise de rendez-vous." },
    ],
  }),
  component: Diagnostic,
});

const DOMAIN_ICONS: Record<TimeLossDomainId, typeof Mail> = {
  emails: Mail,
  documents: FileText,
  crm: Users,
  reporting: BarChart3,
  reunions: Clock,
  autre: Plus,
};

type TransmissionState = {
  referenceId: string;
  transmittedVia: string;
  emailSent: boolean;
  webhookForwarded: boolean;
} | null;

function toggleInList<T extends string>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function sizeToPostes(size: CompanySizeId): Answers["postes"] {
  if (size === "1-10") return "1-10";
  if (size === "11-50") return "11-50";
  return "51+";
}

function Diagnostic() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [a, setA] = useState<Answers>(DEFAULT_ANSWERS);
  const [c, setC] = useState({
    nom: "",
    entreprise: "",
    email: "",
    tel: "",
    modeConversion: "rdv" as "synthese" | "rdv",
    date: "",
    creneau: "10:30",
    canal: "Visioconférence",
    besoin: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [transmission, setTransmission] = useState<TransmissionState>(null);

  const report = useMemo(() => analyzeDiagnostic(a), [a]);
  const realiste = report.impact.scenarios[1]!;

  const setc = (k: keyof typeof c) => (e: { target: { value: string } }) => setC((prev) => ({ ...prev, [k]: e.target.value }));

  const selectDomain = (domainId: TimeLossDomainId) => {
    const mappedTask = TIME_LOSS_DOMAINS[domainId].task;
    setA((prev) => ({
      ...prev,
      domaineChronophage: domainId,
      tachesRepetitives: prev.tachesRepetitives.includes(mappedTask) ? prev.tachesRepetitives : [mappedTask, ...prev.tachesRepetitives],
    }));
  };

  const summaryLines = (refId?: string) => {
    const toolsText = [...a.outils.map((t) => TOOLS[t]), ...(a.outilsTexte.trim() ? [a.outilsTexte.trim()] : [])].join(", ");
    return [
      `Référence dossier : ${refId ?? "brouillon"}`,
      `Entreprise : ${c.entreprise || "-"} (${SECTORS[a.secteur]} · ${COMPANY_SIZES[a.tailleEntreprise]})`,
      `Contact : ${c.nom || "-"} (${ROLES[a.fonction]}) · ${c.email || "-"} · ${c.tel || "-"}`,
      "",
      `Domaine le plus chronophage : ${TIME_LOSS_DOMAINS[a.domaineChronophage].title}`,
      `Service prioritaire : ${SERVICES[a.servicePrincipal]}`,
      `Tâches répétitives : ${a.tachesRepetitives.map((t) => REPETITIVE_TASKS[t]).join(", ") || "-"}`,
      a.tacheLibre ? `Tâche décrite : ${a.tacheLibre}` : "",
      `Équipe concernée : ${a.collaborateurs} collaborateur(s) × ${a.heuresParSemaine} h/sem × ${a.semainesParAn} sem/an (${a.tauxHoraire} €/h)`,
      `Outils utilisés : ${toolsText || "-"}`,
      `Difficultés quotidiennes : ${a.difficultes.map((d) => PAIN_POINTS[d]).join(", ") || "-"}`,
      `Priorité : ${PRIORITIES[a.priorite]}`,
      `Précision : ${c.besoin || "-"}`,
      "",
      `Temps annuel : ${report.impact.heuresAnnuelles} h/an (${report.impact.valeurTempsAnnuel.toLocaleString("fr-FR")} €/an)`,
      `Scénario réaliste (50 %) : ${realiste.heuresLiberees} h libérées/an (~${realiste.economieAnnuelle.toLocaleString("fr-FR")} €/an)`,
      `ROI potentiel estimé : ${report.impact.roiPourcent}% (${report.impact.delaiRetourMois ?? "-"} mois)`,
      `Pack recommandé : ${report.pack.name} (${report.pack.goal}) - Score IA ${report.scoreMaturationIA}/100`,
      "",
      c.modeConversion === "rdv" ? `Rendez-vous souhaité : ${c.date || "à convenir"} à ${c.creneau} (${c.canal})` : "Mode choisi : Synthèse personnalisée sans rendez-vous",
    ].filter(Boolean);
  };

  const downloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      const { doc, filename } = await generateDiagnosticPdf(a, report, {
        ...(transmission?.referenceId ? { referenceId: transmission.referenceId } : {}),
        nom: c.nom || ROLES[a.fonction],
        entreprise: c.entreprise || "Entreprise",
        email: c.email,
        tel: c.tel,
        modeConversion: c.modeConversion,
        date: c.date,
        creneau: c.creneau,
        canal: c.canal,
        besoin: c.besoin || a.tacheLibre,
      });
      doc.save(filename);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const downloadIcs = () => {
    if (!c.date) return;
    const ics = buildCalendarIcs({
      referenceId: transmission?.referenceId ?? "AXEM-RDV",
      date: c.date,
      slot: c.creneau,
      channel: c.canal,
      nom: c.nom || "Client",
      entreprise: c.entreprise || "Entreprise",
      packName: report.pack.name,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rdv-axem-${c.date}.ics`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const submitFollowUp = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    let refId = `AXEM-${Date.now().toString().slice(-6)}`;
    let nextTransmission: TransmissionState = {
      referenceId: refId,
      transmittedVia: "local_only",
      emailSent: false,
      webhookForwarded: false,
    };

    try {
      const pdfBundle = await generateDiagnosticPdf(a, report, {
        nom: c.nom,
        entreprise: c.entreprise,
        email: c.email,
        tel: c.tel,
        modeConversion: c.modeConversion,
        date: c.date,
        creneau: c.creneau,
        canal: c.canal,
        besoin: c.besoin || a.tacheLibre,
      });

      const res = await fetch("/api/diagnostic", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nom: c.nom,
          entreprise: c.entreprise || "Entreprise",
          email: c.email,
          tel: c.tel,
          modeConversion: c.modeConversion,
          date: c.date,
          creneau: c.creneau,
          canal: c.canal,
          besoin: c.besoin || a.tacheLibre,
          packName: report.pack.name,
          roiPourcent: report.impact.roiPourcent,
          economieRealiste: realiste.economieAnnuelle,
          heuresAnnuelles: report.impact.heuresAnnuelles,
          summaryText: summaryLines().join("\n"),
          pdfBase64: pdfBundle.base64,
          pdfFilename: pdfBundle.filename,
        }),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          ok?: boolean;
          referenceId?: string;
          transmittedVia?: string;
          emailSent?: boolean;
          webhookForwarded?: boolean;
        };
        if (json.ok && json.referenceId) {
          refId = json.referenceId;
          nextTransmission = {
            referenceId: json.referenceId,
            transmittedVia: json.transmittedVia ?? "server_recorded",
            emailSent: Boolean(json.emailSent),
            webhookForwarded: Boolean(json.webhookForwarded),
          };
        }
      }
    } catch {
      // Fallback local
    } finally {
      setTransmission(nextTransmission);
      saveDiagnosticRecord({
        referenceId: refId,
        date: new Date().toISOString().slice(0, 10),
        entreprise: c.entreprise || "Entreprise",
        packName: report.pack.name,
        heuresAnnuelles: report.impact.heuresAnnuelles,
        economieRealiste: realiste.economieAnnuelle,
        roiPourcent: report.impact.roiPourcent,
        ...(c.modeConversion === "rdv" && c.date ? { rdv: `${c.date} · ${c.creneau}` } : {}),
      });
      setSubmitting(false);
    }
  };

  const mail = `mailto:${AXEM_EMAIL}?subject=${encodeURIComponent(`[Diagnostic ${transmission?.referenceId ?? "AXEM"}] ${c.entreprise || "Client"} - ${report.pack.name}`)}&body=${encodeURIComponent(summaryLines(transmission?.referenceId).join("\n"))}`;
  const pct = step * 25;

  return (
    <SiteShell
      eyebrow="Diagnostic initial"
      title="Identifions vos opportunités"
      lead="Répondez à quelques questions. Le résultat est une première orientation, pas un audit définitif."
    >
      <div className="wizard-top-actions">
        <Link to="/" className="btn btn--ghost wizard-close">
          Fermer ✕
        </Link>
      </div>

      <section className="card wizard-card" aria-label="Questionnaire de diagnostic en 4 étapes">
        <div className="wizard-progress">
          <div className="wizard-progress__meta">
            <strong>Étape {step} sur 4</strong>
            <span>{pct} %</span>
          </div>
          <div className="wizard-progress__track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="wizard-progress__fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* ÉTAPE 1 : ENTREPRISE & PROFIL P0 */}
        {step === 1 && (
          <div className="wizard-step">
            <h2>Parlons de votre entreprise</h2>
            <p className="wizard-sub">Ces informations servent à contextualiser l'analyse.</p>
            <div className="form">
              <label>
                Nom de l'entreprise
                <input
                  placeholder="Ex. Axem Industries"
                  maxLength={120}
                  value={c.entreprise}
                  onChange={setc("entreprise")}
                />
              </label>
              <label>
                Votre secteur d'activité
                <select
                  value={a.secteur}
                  onChange={(e) => setA((prev) => ({ ...prev, secteur: e.target.value as SectorId }))}
                >
                  {(Object.entries(SECTORS) as [SectorId, string][]).map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Taille de l'entreprise
                <select
                  value={a.tailleEntreprise}
                  onChange={(e) => {
                    const size = e.target.value as CompanySizeId;
                    setA((prev) => ({ ...prev, tailleEntreprise: size, postes: sizeToPostes(size) }));
                  }}
                >
                  {(Object.entries(COMPANY_SIZES) as [CompanySizeId, string][]).map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Nombre de collaborateurs concernés
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={a.collaborateurs}
                  onChange={(e) => setA((prev) => ({ ...prev, collaborateurs: Math.max(1, Number(e.target.value) || 1) }))}
                />
              </label>
              <label className="form__wide">
                Votre fonction
                <select value={a.fonction} onChange={(e) => setA((prev) => ({ ...prev, fonction: e.target.value as RoleId }))}>
                  {(Object.entries(ROLES) as [RoleId, string][]).map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="wizard-nav">
              <Link to="/" className="btn btn--ghost">
                ← Retour
              </Link>
              <button type="button" className="btn" onClick={() => setStep(2)}>
                Continuer →
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 2 : TÂCHES RÉPÉTITIVES & DIFFICULTÉS QUOTIDIENNES */}
        {step === 2 && (
          <div className="wizard-step">
            <h2>Où perdez-vous le plus de temps ?</h2>
            <p className="wizard-sub">Sélectionnez le domaine le plus chronophage, les tâches répétitives et vos difficultés quotidiennes.</p>

            <div className="domain-grid">
              {(Object.entries(TIME_LOSS_DOMAINS) as [TimeLossDomainId, (typeof TIME_LOSS_DOMAINS)[TimeLossDomainId]][]).map(([id, d]) => {
                const Icon = DOMAIN_ICONS[id];
                const selected = a.domaineChronophage === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`domain-card ${selected ? "is-on" : ""}`}
                    onClick={() => selectDomain(id)}
                  >
                    <strong>
                      <Icon size={16} strokeWidth={1.6} aria-hidden="true" /> {d.title}
                    </strong>
                    <span>{d.sub}</span>
                  </button>
                );
              })}
            </div>

            <div className="form wizard-blocks">
              <fieldset className="form__wide">
                <legend>Service principal concerné</legend>
                <div className="choices">
                  {(Object.entries(SERVICES) as [ServiceId, string][]).map(([v, label]) => (
                    <label key={v} className={a.servicePrincipal === v ? "is-on" : ""}>
                      <input
                        type="radio"
                        name="servicePrincipal"
                        checked={a.servicePrincipal === v}
                        onChange={() => setA((prev) => ({ ...prev, servicePrincipal: v }))}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="form__wide">
                <legend>Tâches répétitives chaque semaine (choix multiples)</legend>
                <div className="choices">
                  {(Object.entries(REPETITIVE_TASKS) as [TaskId, string][]).map(([v, label]) => {
                    const checked = a.tachesRepetitives.includes(v);
                    return (
                      <label key={v} className={checked ? "is-on" : ""}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => setA((prev) => ({ ...prev, tachesRepetitives: toggleInList(prev.tachesRepetitives, v) }))}
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="form__wide">
                <legend>Difficultés quotidiennes rencontrées (choix multiples)</legend>
                <div className="choices">
                  {(Object.entries(PAIN_POINTS) as [PainId, string][]).map(([v, label]) => {
                    const checked = a.difficultes.includes(v);
                    return (
                      <label key={v} className={checked ? "is-on" : ""}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => setA((prev) => ({ ...prev, difficultes: toggleInList(prev.difficultes, v) }))}
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <label className="form__wide">
                Décrivez brièvement une tâche répétitive (facultatif)
                <textarea
                  rows={3}
                  maxLength={1000}
                  placeholder="Ex. : recopier les informations des demandes reçues dans notre CRM…"
                  value={a.tacheLibre}
                  onChange={(e) => setA((prev) => ({ ...prev, tacheLibre: e.target.value }))}
                />
              </label>
            </div>

            <div className="wizard-nav">
              <button type="button" className="btn btn--ghost" onClick={() => setStep(1)}>
                ← Retour
              </button>
              <button type="button" className="btn" onClick={() => setStep(3)}>
                Continuer →
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 3 : TEMPS MOBILISÉ & OUTILS UTILISÉS */}
        {step === 3 && (
          <div className="wizard-step">
            <h2>Évaluons le temps mobilisé</h2>
            <p className="wizard-sub">Une estimation approximative suffit à ce stade.</p>

            <div className="form">
              <label>
                Heures répétitives par semaine et par personne
                <input
                  type="number"
                  min={0.5}
                  max={60}
                  step={0.5}
                  value={a.heuresParSemaine}
                  onChange={(e) => setA((prev) => ({ ...prev, heuresParSemaine: Math.max(0.5, Number(e.target.value) || 0.5) }))}
                />
              </label>
              <label>
                Coût horaire chargé estimé (€)
                <input
                  type="number"
                  min={15}
                  max={300}
                  step={1}
                  value={a.tauxHoraire}
                  onChange={(e) => setA((prev) => ({ ...prev, tauxHoraire: Math.max(15, Number(e.target.value) || 15) }))}
                />
              </label>
              <label>
                Semaines travaillées par an
                <input
                  type="number"
                  min={10}
                  max={52}
                  value={a.semainesParAn}
                  onChange={(e) => setA((prev) => ({ ...prev, semainesParAn: Math.min(52, Math.max(10, Number(e.target.value) || 47)) }))}
                />
              </label>
              <label>
                Quels outils utilisez-vous ?
                <input
                  placeholder="Ex. Excel, Outlook, CRM, ERP…"
                  maxLength={250}
                  value={a.outilsTexte}
                  onChange={(e) => setA((prev) => ({ ...prev, outilsTexte: e.target.value }))}
                />
              </label>

              <fieldset className="form__wide">
                <legend>Outils principaux utilisés (sélection rapide)</legend>
                <div className="choices">
                  {(Object.entries(TOOLS) as [ToolId, string][]).map(([v, label]) => {
                    const checked = a.outils.includes(v);
                    return (
                      <label key={v} className={checked ? "is-on" : ""}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => setA((prev) => ({ ...prev, outils: toggleInList(prev.outils, v) }))}
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="form__wide">
                <legend>Priorité d'amélioration n°1</legend>
                <div className="choices">
                  {(Object.entries(PRIORITIES) as [PriorityId, string][]).map(([v, label]) => (
                    <label key={v} className={a.priorite === v ? "is-on" : ""}>
                      <input type="radio" name="priorite" checked={a.priorite === v} onChange={() => setA((prev) => ({ ...prev, priorite: v }))} />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend>Suivi d'indicateurs KPI avant/après ?</legend>
                <div className="choices">
                  {[true, false].map((v) => (
                    <label key={String(v)} className={a.indicateurs === v ? "is-on" : ""}>
                      <input type="radio" name="indicateurs" checked={a.indicateurs === v} onChange={() => setA((prev) => ({ ...prev, indicateurs: v }))} />
                      {v ? "Oui" : "Non"}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend>Gouvernance & comité de pilotage ?</legend>
                <div className="choices">
                  {[true, false].map((v) => (
                    <label key={String(v)} className={a.gouvernance === v ? "is-on" : ""}>
                      <input type="radio" name="gouvernance" checked={a.gouvernance === v} onChange={() => setA((prev) => ({ ...prev, gouvernance: v }))} />
                      {v ? "Oui" : "Non"}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="wizard-nav">
              <button type="button" className="btn btn--ghost" onClick={() => setStep(2)}>
                ← Retour
              </button>
              <button type="button" className="btn" onClick={() => setStep(4)}>
                Continuer →
              </button>
            </div>
          </div>
        )}

        {/* ÉTAPE 4 : ANALYSE COMPLÈTE, PDF DE SYNTHÈSE & SUITES POSSIBLES */}
        {step === 4 && (
          <div className="wizard-step">
            <h2>Votre première analyse est prête</h2>
            <p className="wizard-sub">Voici une estimation indicative calculée à partir de vos réponses.</p>

            <div className="wizard-highlight">
              <div>
                <span>Temps annuel consacré aux tâches répétitives</span>
                <strong>{report.impact.heuresAnnuelles.toLocaleString("fr-FR")} h</strong>
              </div>
              <div>
                <span>Valeur théorique du temps correspondant</span>
                <strong>{report.impact.valeurTempsAnnuel.toLocaleString("fr-FR")} €</strong>
              </div>
              <div>
                <span>Pack recommandé ({report.pack.goal})</span>
                <strong>{report.pack.name}</strong>
              </div>
            </div>

            <div className="wizard-piste">
              <span className="piste-badge">Piste à investiguer · Score IA {report.scoreMaturationIA} / 100</span>
              <h3>{TIME_LOSS_DOMAINS[a.domaineChronophage].title}</h3>
              <p>{TIME_LOSS_DOMAINS[a.domaineChronophage].piste}</p>
            </div>

            <div className="result__block">
              <h3>Scénarios d'impact économique & ROI</h3>
              <div className="roi-grid">
                {report.impact.scenarios.map((s) => (
                  <div key={s.id} className={`roi-card ${s.id === "realiste" ? "is-featured" : ""}`}>
                    <span className="roi-card__label">{s.label}</span>
                    <strong>{s.economieAnnuelle.toLocaleString("fr-FR")} € / an</strong>
                    <span>
                      {s.heuresLiberees.toLocaleString("fr-FR")} h libérées · {s.etpEquivalents} ETP
                    </span>
                  </div>
                ))}
                <div className="roi-card">
                  <span className="roi-card__label">Coût indicatif An 1</span>
                  <strong>{report.impact.coutEstime.totalAn1.toLocaleString("fr-FR")} €</strong>
                  <span>
                    ROI {report.impact.roiPourcent}% · Retour {report.impact.delaiRetourMois ?? "-"} mois
                  </span>
                </div>
              </div>
            </div>

            <div className="result__block">
              <h3>Automatisations IA & justifications</h3>
              <ul className="result__list">
                {report.justifications.map((j) => (
                  <li key={j}>{j}</li>
                ))}
              </ul>
              <div className="packs wizard-usecases">
                {report.useCases.map((u) => (
                  <article key={u.id} className="card pack">
                    <span className="pack__n">{u.gainEstime}</span>
                    <h4>{u.titre}</h4>
                    <p>{u.description}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="result__block">
              <h3>Indicateurs mesurables Avant / Après</h3>
              <div className="kpi-table">
                {report.kpisSuivi.map((k) => (
                  <div key={k.indicateur} className="kpi-row">
                    <strong>{k.indicateur}</strong>
                    <span>Avant : {k.avant}</span>
                    <span className="kpi-row__after">Cible : {k.cibleApres}</span>
                  </div>
                ))}
              </div>
            </div>

            <p className="wizard-disclaimer">
              Cette valeur représente le coût théorique du temps déclaré, pas une économie garantie. L'automatisabilité, les coûts de solution et le contrôle humain doivent être évalués.
            </p>

            <div className="wizard-nav">
              <button type="button" className="btn btn--ghost" onClick={() => setStep(3)}>
                ← Retour
              </button>
              <div className="wizard-actions">
                <button type="button" className="btn btn--ghost" onClick={downloadPdf} disabled={downloadingPdf}>
                  {downloadingPdf ? "Génération PDF…" : "Télécharger le PDF de synthèse"}
                </button>
                <button type="button" className="btn" onClick={() => setShowFollowUp((v) => !v)}>
                  {showFollowUp ? "Masquer les suites" : "Voir les suites possibles →"}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* PANNEAU DE CONVERSION : SYNTHÈSE EMAIL OU PRISE DE RENDEZ-VOUS */}
      {step === 4 && showFollowUp && (
        <section className="card result" aria-live="polite">
          <p className="eyebrow">Transmission AXEM & prise de rendez-vous</p>
          <h2>Recevez votre dossier ou planifiez un échange</h2>
          <form className="form" onSubmit={submitFollowUp}>
            <label>
              Nom complet
              <input required maxLength={100} value={c.nom} onChange={setc("nom")} />
            </label>
            <label>
              Entreprise
              <input required maxLength={100} value={c.entreprise} onChange={setc("entreprise")} />
            </label>
            <label>
              E-mail professionnel
              <input required type="email" maxLength={255} value={c.email} onChange={setc("email")} />
            </label>
            <label>
              Téléphone
              <input type="tel" maxLength={30} value={c.tel} onChange={setc("tel")} />
            </label>

            <fieldset className="form__wide">
              <legend>Suite souhaitée</legend>
              <div className="choices">
                <label className={c.modeConversion === "rdv" ? "is-on" : ""}>
                  <input
                    type="radio"
                    name="modeConversion"
                    checked={c.modeConversion === "rdv"}
                    onChange={() => setC((prev) => ({ ...prev, modeConversion: "rdv" }))}
                  />
                  Prendre rendez-vous avec AXEM
                </label>
                <label className={c.modeConversion === "synthese" ? "is-on" : ""}>
                  <input
                    type="radio"
                    name="modeConversion"
                    checked={c.modeConversion === "synthese"}
                    onChange={() => setC((prev) => ({ ...prev, modeConversion: "synthese" }))}
                  />
                  Recevoir la synthèse sans rendez-vous
                </label>
              </div>
            </fieldset>

            {c.modeConversion === "rdv" && (
              <>
                <label>
                  Date de rendez-vous souhaitée
                  <input required type="date" value={c.date} onChange={setc("date")} />
                </label>
                <label>
                  Créneau horaire
                  <select value={c.creneau} onChange={setc("creneau")}>
                    <option value="09:00">09:00 - Matin</option>
                    <option value="10:30">10:30 - Matin</option>
                    <option value="14:00">14:00 - Après-midi</option>
                    <option value="15:30">15:30 - Après-midi</option>
                    <option value="17:00">17:00 - Fin de journée</option>
                  </select>
                </label>
                <label>
                  Canal
                  <select value={c.canal} onChange={setc("canal")}>
                    <option>Visioconférence</option>
                    <option>Téléphone</option>
                    <option>Sur site</option>
                  </select>
                </label>
              </>
            )}

            <label className="form__wide">
              Message complémentaire (facultatif)
              <textarea rows={2} maxLength={1500} value={c.besoin} onChange={setc("besoin")} />
            </label>

            <div className="form__wide result__actions">
              <button className="btn" type="submit" disabled={submitting}>
                {submitting ? "Transmission en cours…" : "Transmettre mon diagnostic à AXEM →"}
              </button>
            </div>
          </form>

          {transmission && (
            <div className="result__block">
              <p className="notice">
                {transmission.emailSent
                  ? `Dossier ${transmission.referenceId} et synthèse PDF transmis automatiquement à ${AXEM_EMAIL}.`
                  : `Dossier ${transmission.referenceId} enregistré sur le serveur. Vous pouvez télécharger le PDF ou l'envoyer via votre messagerie vers ${AXEM_EMAIL}.`}
              </p>
              <div className="result__actions">
                <button type="button" className="btn" onClick={downloadPdf}>
                  Télécharger le PDF ({transmission.referenceId})
                </button>
                {c.modeConversion === "rdv" && c.date && (
                  <button type="button" className="btn btn--ghost" onClick={downloadIcs}>
                    Ajouter à mon agenda (.ics)
                  </button>
                )}
                <a className="btn btn--ghost" href={mail}>
                  Envoyer par e-mail à AXEM
                </a>
              </div>
            </div>
          )}
        </section>
      )}
    </SiteShell>
  );
}
