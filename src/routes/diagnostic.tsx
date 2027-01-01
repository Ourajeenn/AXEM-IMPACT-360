import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { CAL_BOOKING_URL, SiteShell } from "@/components/SiteShell";
import {
  AXEM_EMAIL,
  COMPANY_SIZES,
  DEFAULT_ANSWERS,
  DEFAULT_PROCESS_TASKS,
  DEFAULT_SCENARIO_HYPOTHESES,
  OBJECTIVES,
  OPERATIONAL_DIFFICULTIES,
  PROCESS_DOMAINS,
  REPETITIVE_TASKS,
  ROLES,
  SECTORS,
  SERVICES,
  TOOLS,
  analyzeDiagnostic,
  buildCalendarIcs,
  type Answers,
  type DifficultyId,
  type ObjectiveId,
  type ProcessDomainId,
  type ProcessTaskInput,
  type RoleId,
  type SectorId,
  type ServiceId,
  type TaskId,
  type ToolId,
} from "@/lib/diagnostic";
import { fmtPdfInt, generateDiagnosticPdf, loadJsPdf } from "@/lib/diagnostic-pdf";

export const Route = createFileRoute("/diagnostic")({
  head: () => ({
    meta: [
      { title: "Diagnostic IA & Calculateur ROI - AXEM IMPACT-360" },
      { name: "description", content: "Diagnostic opérationnel complet : analyse des tâches, automatisabilité, capacité récupérable, ROI conditionnel et synthèse PDF." },
    ],
  }),
  component: DiagnosticPage,
});

const STORAGE_KEY = "axem_diagnostic_draft_v2";
const STEPS = [
  { id: 1, title: "1. Entreprise & objectifs" },
  { id: 2, title: "2. Processus & charge" },
  { id: 3, title: "3. Scénarios & ROI réaliste" },
  { id: 4, title: "4. Rapport, PDF & RDV" },
] as const;

function toggleArray<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function DiagnosticPage() {
  const [answers, setAnswers] = useState<Answers>(DEFAULT_ANSWERS);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [showFormulas, setShowFormulas] = useState(false);

  // Form contact & conversion
  const [nom, setNom] = useState("");
  const [entreprise, setEntreprise] = useState("");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [modeConversion, setModeConversion] = useState<"synthese" | "rdv">("rdv");
  const [date, setDate] = useState("");
  const [creneau, setCreneau] = useState("10:30");
  const [canal, setCanal] = useState("Visioconférence");
  const [besoin, setBesoin] = useState("");

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfFilename, setPdfFilename] = useState<string>("diagnostic-axem.pdf");

  // Précharger jsPDF pour éviter que le navigateur bloque le téléchargement après un await
  useEffect(() => {
    loadJsPdf().catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  // Charger brouillon localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Answers>;
        setAnswers((prev) => ({
          ...prev,
          ...parsed,
          volumes: { ...prev.volumes, ...(parsed.volumes ?? {}) },
          coutsProjet: { ...prev.coutsProjet, ...(parsed.coutsProjet ?? {}) },
          beneficesMonetisables: { ...prev.beneficesMonetisables, ...(parsed.beneficesMonetisables ?? {}) },
          hypotheses: parsed.hypotheses?.length === 3 ? parsed.hypotheses : prev.hypotheses,
          processTasks: parsed.processTasks?.length ? parsed.processTasks : prev.processTasks,
        }));
      }
    } catch {
      // Ignore corrupt storage
    }
  }, []);

  // Sauvegarde temporaire à chaque modification
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Ignore quota errors
    }
  }, [answers]);

  const report = useMemo(() => analyzeDiagnostic(answers), [answers]);
  const { impact } = report;

  const clientInfo = {
    referenceId: referenceId ?? undefined,
    nom: nom || "Dirigeant",
    entreprise: entreprise || answers.entrepriseNom || "Votre entreprise",
    email: email || "non-renseigne@client.fr",
    tel: tel || "-",
    modeConversion,
    date,
    creneau,
    canal,
    besoin,
  };

  const addTask = () => {
    const nextIdx = answers.processTasks.length + 1;
    const baseTask = DEFAULT_PROCESS_TASKS[0]!;
    setAnswers((a) => ({
      ...a,
      useDetailedTasks: true,
      processTasks: [
        ...a.processTasks,
        {
          ...baseTask,
          id: `task-${Date.now()}-${nextIdx}`,
          nom: `Processus ${nextIdx}`,
          description: "",
          service: a.servicePrincipal,
        },
      ],
    }));
  };

  const updateTask = (idx: number, patch: Partial<ProcessTaskInput>) => {
    setAnswers((a) => ({
      ...a,
      processTasks: a.processTasks.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
    }));
  };

  const removeTask = (idx: number) => {
    setAnswers((a) => ({
      ...a,
      processTasks: a.processTasks.filter((_, i) => i !== idx),
    }));
  };

  const handleDownloadPdf = async () => {
    setBusy(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const { blob, filename } = await generateDiagnosticPdf(answers, report, clientInfo);
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      setPdfFilename(filename);

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.rel = "noopener";
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      window.setTimeout(() => {
        link.remove();
      }, 1500);

      setStatusMsg(`Synthèse PDF (1 page) prête : ${filename}`);
    } catch (err) {
      console.error("Erreur génération PDF:", err);
      setErrorMsg(`Impossible de générer le PDF : ${err instanceof Error ? err.message : "erreur inconnue"}`);
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadIcs = () => {
    if (!date) {
      setErrorMsg("Sélectionnez d'abord une date pour générer l'invitation calendrier (.ics).");
      return;
    }
    const ics = buildCalendarIcs({
      referenceId: referenceId ?? "AXEM-RDV",
      date,
      slot: creneau,
      channel: canal,
      nom: clientInfo.nom,
      entreprise: clientInfo.entreprise,
      packName: report.pack.name,
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rendez-vous-axem.ics";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!nom.trim() || !email.trim()) {
      setErrorMsg("Renseignez votre nom et votre adresse e-mail professionnelle.");
      return;
    }
    setBusy(true);
    try {
      const { filename, base64 } = await generateDiagnosticPdf(answers, report, clientInfo);
      const summaryText = report.rapportSections.map((s) => `${s.numero}. ${s.titre}\n- ${s.contenu.join("\n- ")}`).join("\n\n");
      const central = impact.scenarios[1]!;

      const res = await fetch("/api/diagnostic", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          nom: nom.trim(),
          entreprise: (entreprise || answers.entrepriseNom || "Entreprise").trim(),
          email: email.trim(),
          tel: tel.trim(),
          modeConversion,
          date,
          creneau,
          canal,
          besoin: besoin.trim(),
          packName: report.pack.name,
          roiPourcent: impact.roiPourcent,
          economieRealiste: central.valeurCapaciteLiberee,
          heuresAnnuelles: impact.heuresAnnuelles,
          summaryText,
          answers,
          pdfBase64: base64,
          pdfFilename: filename,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; referenceId?: string; error?: string };
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error ?? "L'envoi a échoué. Vérifiez vos champs ou téléchargez le PDF directement.");
      } else {
        setReferenceId(json.referenceId ?? "AXEM-OK");
        setStatusMsg(`Dossier ${json.referenceId} enregistré et calculé côté serveur pour ${AXEM_EMAIL}.`);
      }
    } catch {
      setErrorMsg("Erreur réseau pendant la transmission. Vous pouvez télécharger la synthèse PDF ci-dessous.");
    } finally {
      setBusy(false);
    }
  };

  const resetAll = () => {
    setAnswers(DEFAULT_ANSWERS);
    setStep(1);
    setStatusMsg("Questionnaire réinitialisé.");
  };

  return (
    <SiteShell
      eyebrow="Module 01 - Diagnostic intelligent & ROI réaliste"
      title="Évaluer vos processus avant d'investir."
      lead="Identifiez où l'entreprise perd du temps, ce qui est réellement automatisable, la capacité récupérable et les conditions de rentabilité."
    >
      {/* Barre d'avancement cliquable (permet de revenir modifier toute réponse) */}
      <div className="diag-stepper">
        <div className="diag-stepper__bar">
          {STEPS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`diag-step ${step === s.id ? "is-active" : step > s.id ? "is-done" : ""}`}
              onClick={() => setStep(s.id)}
            >
              {s.title}
            </button>
          ))}
        </div>
        <div className="diag-meta">
          <span className="pill">Score maturité : {report.scoreMaturationIA}/100</span>
          <span className="pill">Fiabilité : {report.indiceFiabilite.niveau}</span>
          <span className="pill">Formule : {report.pack.shortName}</span>
          <button type="button" className="diag-reset" onClick={resetAll}>
            Réinitialiser
          </button>
        </div>
      </div>

      {/* Alertes de cohérence */}
      {report.alertesCoherence.length > 0 && (
        <aside className="card diag-alerts" aria-label="Points d'attention sur les données">
          <strong>Points d'attention sur vos données et hypothèses</strong>
          <ul>
            {report.alertesCoherence.map((al) => (
              <li key={al}>{al}</li>
            ))}
          </ul>
        </aside>
      )}

      {/* ÉTAPE 1 : PROFIL & OBJECTIFS */}
      {step === 1 && (
        <div className="grid2">
          <section className="card fields">
            <h2>1. Informations générales sur l'entreprise</h2>
            <label>
              Nom de l'entreprise
              <input
                type="text"
                placeholder="Ex. Menuiserie Lambert"
                value={answers.entrepriseNom}
                onChange={(e) => {
                  setAnswers((a) => ({ ...a, entrepriseNom: e.target.value }));
                  if (!entreprise) setEntreprise(e.target.value);
                }}
              />
            </label>
            <label>
              Secteur d'activité
              <select value={answers.secteur} onChange={(e) => setAnswers((a) => ({ ...a, secteur: e.target.value as SectorId }))}>
                {Object.entries(SECTORS).map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
            </label>
            <label>
              Taille de l'entreprise
              <select value={answers.tailleEntreprise} onChange={(e) => setAnswers((a) => ({ ...a, tailleEntreprise: e.target.value as Answers["tailleEntreprise"] }))}>
                {Object.entries(COMPANY_SIZES).map(([id, label]) => (
                  <option key={id} value={id}>{label}</option>
                ))}
              </select>
            </label>
            <div className="fields__row">
              <label>
                Effectif total
                <input
                  type="number"
                  min={1}
                  max={50000}
                  value={answers.collaborateursTotal}
                  onChange={(e) => setAnswers((a) => ({ ...a, collaborateursTotal: Math.max(1, Number(e.target.value) || 1) }))}
                />
              </label>
              <label>
                Collaborateurs concernés
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={answers.collaborateurs}
                  onChange={(e) => setAnswers((a) => ({ ...a, collaborateurs: Math.max(1, Number(e.target.value) || 1) }))}
                />
              </label>
            </div>
            <div className="fields__row">
              <label>
                Votre fonction
                <select value={answers.fonction} onChange={(e) => setAnswers((a) => ({ ...a, fonction: e.target.value as RoleId }))}>
                  {Object.entries(ROLES).map(([id, label]) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
              </label>
              <label>
                Service principal analysé
                <select value={answers.servicePrincipal} onChange={(e) => setAnswers((a) => ({ ...a, servicePrincipal: e.target.value as ServiceId }))}>
                  {Object.entries(SERVICES).map(([id, label]) => (
                    <option key={id} value={id}>{label}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="card">
            <h2>Objectifs recherchés & qualification</h2>
            <p className="muted">Plusieurs choix possibles pour hiérarchiser nos recommandations :</p>
            <div className="choices choices--2">
              {(Object.entries(OBJECTIVES) as [ObjectiveId, string][]).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`choice ${answers.objectifs.includes(id) ? "is-on" : ""}`}
                  onClick={() => setAnswers((a) => ({ ...a, objectifs: toggleArray(a.objectifs, id), priorite: id }))}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="check">
              <input type="checkbox" checked={answers.indicateurs} onChange={(e) => setAnswers((a) => ({ ...a, indicateurs: e.target.checked }))} />
              <span>Nous souhaitons un suivi régulier des indicateurs avant/après (Formule Performance)</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={answers.gouvernance} onChange={(e) => setAnswers((a) => ({ ...a, gouvernance: e.target.checked }))} />
              <span>Nous avons besoin d'un référent dédié et d'une gouvernance IA (Formule Partenaire)</span>
            </label>
            <div className="result__actions">
              <button type="button" className="btn" onClick={() => setStep(2)}>
                Étape 2 : Analyse des processus -&gt;
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ÉTAPE 2 : ANALYSE DES PROCESSUS & VOLUMES */}
      {step === 2 && (
        <div className="stack">
          <section className="card">
            <div className="diag-head-row">
              <div>
                <h2>2. Analyse des tâches et du temps actuel</h2>
                <p className="muted">Choisissez la saisie rapide globale ou détaillez chaque tâche pour évaluer sa faisabilité et éviter le double comptage.</p>
              </div>
              <div className="diag-mode-switch">
                <button
                  type="button"
                  className={`choice ${!answers.useDetailedTasks ? "is-on" : ""}`}
                  onClick={() => setAnswers((a) => ({ ...a, useDetailedTasks: false }))}
                >
                  Mode global rapide
                </button>
                <button
                  type="button"
                  className={`choice ${answers.useDetailedTasks ? "is-on" : ""}`}
                  onClick={() => setAnswers((a) => ({ ...a, useDetailedTasks: true }))}
                >
                  Processus détaillés ({answers.processTasks.length})
                </button>
              </div>
            </div>

            {!answers.useDetailedTasks ? (
              <div className="grid2">
                <div className="fields">
                  <label>
                    Domaine le plus chronophage
                    <select value={answers.domaineChronophage} onChange={(e) => setAnswers((a) => ({ ...a, domaineChronophage: e.target.value as ProcessDomainId }))}>
                      {Object.entries(PROCESS_DOMAINS).map(([id, d]) => (
                        <option key={id} value={id}>{d.title}</option>
                      ))}
                    </select>
                  </label>
                  <div className="fields__row">
                    <label>
                      Collaborateurs concernés
                      <input
                        type="number"
                        min={1}
                        value={answers.collaborateurs}
                        onChange={(e) => setAnswers((a) => ({ ...a, collaborateurs: Math.max(1, Number(e.target.value) || 1) }))}
                      />
                    </label>
                    <label>
                      Heures répétitives / sem / pers.
                      <input
                        type="number"
                        min={0.5}
                        step={0.5}
                        value={answers.heuresParSemaine}
                        onChange={(e) => setAnswers((a) => ({ ...a, heuresParSemaine: Math.max(0.5, Number(e.target.value) || 0.5) }))}
                      />
                    </label>
                  </div>
                  <div className="fields__row">
                    <label>
                      Semaines travaillées / an
                      <input
                        type="number"
                        min={1}
                        max={52}
                        value={answers.semainesParAn}
                        onChange={(e) => setAnswers((a) => ({ ...a, semainesParAn: Math.min(52, Math.max(1, Number(e.target.value) || 45)) }))}
                      />
                    </label>
                    <label>
                      Coût horaire chargé moyen (€)
                      <input
                        type="number"
                        min={10}
                        value={answers.tauxHoraire}
                        onChange={(e) => setAnswers((a) => ({ ...a, tauxHoraire: Math.max(10, Number(e.target.value) || 15) }))}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <p className="muted">Tâches répétitives identifiées :</p>
                  <div className="choices choices--2">
                    {(Object.entries(REPETITIVE_TASKS) as [TaskId, string][]).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        className={`choice ${answers.tachesRepetitives.includes(id) ? "is-on" : ""}`}
                        onClick={() => setAnswers((a) => ({ ...a, tachesRepetitives: toggleArray(a.tachesRepetitives, id) }))}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <label className="diag-block-label">
                    Précisez une tâche métier concrète (facultatif)
                    <input
                      type="text"
                      placeholder="Ex. Ressaisir les bons de commande PDF dans notre ERP..."
                      value={answers.tacheLibre}
                      onChange={(e) => setAnswers((a) => ({ ...a, tacheLibre: e.target.value }))}
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="stack">
                {answers.processTasks.map((task, idx) => (
                  <div key={task.id} className="diag-task-card">
                    <div className="diag-head-row">
                      <strong>Tâche #{idx + 1} - {task.nom}</strong>
                      {answers.processTasks.length > 1 && (
                        <button type="button" className="diag-reset" onClick={() => removeTask(idx)}>
                          Supprimer
                        </button>
                      )}
                    </div>
                    <div className="grid2">
                      <div className="fields">
                        <label>
                          Nom de la tâche
                          <input type="text" value={task.nom} onChange={(e) => updateTask(idx, { nom: e.target.value })} />
                        </label>
                        <label>
                          Domaine
                          <select value={task.domaine} onChange={(e) => updateTask(idx, { domaine: e.target.value as ProcessDomainId })}>
                            {Object.entries(PROCESS_DOMAINS).map(([id, d]) => (
                              <option key={id} value={id}>{d.title}</option>
                            ))}
                          </select>
                        </label>
                        <div className="fields__row">
                          <label>
                            Occurrences
                            <input type="number" min={1} value={task.occurrences} onChange={(e) => updateTask(idx, { occurrences: Math.max(1, Number(e.target.value) || 1) })} />
                          </label>
                          <label>
                            Période
                            <select value={task.periode} onChange={(e) => updateTask(idx, { periode: e.target.value as ProcessTaskInput["periode"] })}>
                              <option value="jour">Par jour (x5 sem)</option>
                              <option value="semaine">Par semaine</option>
                              <option value="mois">Par mois (x12)</option>
                            </select>
                          </label>
                        </div>
                        <div className="fields__row">
                          <label>
                            Durée traitement (min)
                            <input type="number" min={1} value={task.dureeMinutes} onChange={(e) => updateTask(idx, { dureeMinutes: Math.max(1, Number(e.target.value) || 1) })} />
                          </label>
                          <label>
                            Collaborateurs impliqués
                            <input type="number" min={1} value={task.collaborateursImpliques} onChange={(e) => updateTask(idx, { collaborateursImpliques: Math.max(1, Number(e.target.value) || 1) })} />
                          </label>
                        </div>
                        <label className="check">
                          <input type="checkbox" checked={task.volumeParCollaborateur} onChange={(e) => updateTask(idx, { volumeParCollaborateur: e.target.checked })} />
                          <span>Ces occurrences sont par collaborateur (décocher si volume total d'équipe pour éviter le double comptage)</span>
                        </label>
                      </div>

                      <div className="fields">
                        <div className="fields__row">
                          <label>
                            Standardisation
                            <select value={task.standardisation} onChange={(e) => updateTask(idx, { standardisation: e.target.value as ProcessTaskInput["standardisation"] })}>
                              <option value="elevee">Élevée</option>
                              <option value="moyenne">Moyenne</option>
                              <option value="faible">Faible</option>
                            </select>
                          </label>
                          <label>
                            Qualité des données
                            <select value={task.qualiteDonnees} onChange={(e) => updateTask(idx, { qualiteDonnees: e.target.value as ProcessTaskInput["qualiteDonnees"] })}>
                              <option value="bonne">Bonne</option>
                              <option value="moyenne">Moyenne</option>
                              <option value="insuffisante">Insuffisante</option>
                            </select>
                          </label>
                        </div>
                        <div className="fields__row">
                          <label>
                            Règles métier
                            <select value={task.reglesMetier} onChange={(e) => updateTask(idx, { reglesMetier: e.target.value as ProcessTaskInput["reglesMetier"] })}>
                              <option value="claires">Claires et documentées</option>
                              <option value="partielles">Partielles</option>
                              <option value="non_documentees">Non documentées</option>
                            </select>
                          </label>
                          <label>
                            Validation humaine
                            <select value={task.validationHumaine} onChange={(e) => updateTask(idx, { validationHumaine: e.target.value as ProcessTaskInput["validationHumaine"] })}>
                              <option value="indispensable">Indispensable</option>
                              <option value="moyenne">Moyenne</option>
                              <option value="faible">Faible</option>
                            </select>
                          </label>
                        </div>
                        <div className="fields__row">
                          <label>
                            Intégration technique
                            <select value={task.integrationTechnique} onChange={(e) => updateTask(idx, { integrationTechnique: e.target.value as ProcessTaskInput["integrationTechnique"] })}>
                              <option value="simple">Simple</option>
                              <option value="intermediaire">Intermédiaire</option>
                              <option value="complexe">Complexe</option>
                            </select>
                          </label>
                          <label>
                            Outils utilisés
                            <input type="text" value={task.outils} onChange={(e) => updateTask(idx, { outils: e.target.value })} />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div>
                  <button type="button" className="btn btn--ghost" onClick={addTask}>
                    + Ajouter une tâche à analyser
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="card">
            <h2>Outils, difficultés opérationnelles & volumes</h2>
            <p className="muted">Outils utilisés :</p>
            <div className="choices choices--3">
              {(Object.entries(TOOLS) as [ToolId, string][]).map(([id, label]) => (
                <button key={id} type="button" className={`choice ${answers.outils.includes(id) ? "is-on" : ""}`} onClick={() => setAnswers((a) => ({ ...a, outils: toggleArray(a.outils, id) }))}>
                  {label}
                </button>
              ))}
            </div>
            <label className="diag-block-label">
              Autres logiciels métier (ERP, CRM, comptabilité...)
              <input type="text" placeholder="Ex. Sage, EBP, HubSpot, Pennylane..." value={answers.outilsTexte} onChange={(e) => setAnswers((a) => ({ ...a, outilsTexte: e.target.value }))} />
            </label>

            <p className="muted" style={{ marginTop: 18 }}>Difficultés rencontrées au quotidien (choix multiples) :</p>
            <div className="choices choices--3">
              {(Object.entries(OPERATIONAL_DIFFICULTIES) as [DifficultyId, string][]).map(([id, label]) => (
                <button key={id} type="button" className={`choice ${answers.difficultes.includes(id) ? "is-on" : ""}`} onClick={() => setAnswers((a) => ({ ...a, difficultes: toggleArray(a.difficultes, id) }))}>
                  {label}
                </button>
              ))}
            </div>

            <div className="result__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setStep(1)}>
                &lt;- Retour
              </button>
              <button type="button" className="btn" onClick={() => setStep(3)}>
                Étape 3 : Calculateur d'impact & ROI -&gt;
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ÉTAPE 3 : CALCULATEUR RÉALISTE, HYPOTHÈSES MODIFIABLES & ROI CONDITIONNEL */}
      {step === 3 && (
        <div className="stack">
          <section className="card">
            <div className="diag-head-row">
              <div>
                <h2>3. Temps actuel mobilisé & scénarios réalistes</h2>
                <p className="muted">{impact.noteValorisation}</p>
              </div>
              <button type="button" className="btn btn--ghost" onClick={() => setShowFormulas((v) => !v)}>
                {showFormulas ? "Masquer les formules" : "Voir les formules de calcul"}
              </button>
            </div>

            {showFormulas && (
              <div className="diag-formula-box">
                <p><strong>Temps initial (donnée saisie) :</strong> H0 = V x T (sans double comptage si volume partagé). Exemple de contrôle : 21 pers. x 2 h/sem x 45 sem = 1 890 h/an (x 15 € = 28 350 € de valorisation théorique).</p>
                <p><strong>Volume automatisé réaliste (hypothèse) :</strong> Va = V x A (% éligible) x R (% réussite) x U (% adoption).</p>
                <p><strong>Temps net libéré (hypothèse) :</strong> Hlibéré = (Va x T) - (Va x H_résiduel + Exceptions). Jamais 100 % automatique.</p>
                <p><strong>ROI conditionnel :</strong> Calculé uniquement lorsque les coûts initiaux/récurrents ET des bénéfices financiers monétisables sont renseignés.</p>
              </div>
            )}

            <div className="diag-kpis-top">
              <div className="diag-kpi-box">
                <span>Donnée saisie - Temps annuel (H0)</span>
                <strong>{fmtPdfInt(impact.heuresAnnuelles)} h / an</strong>
                <small>{impact.tempsMoyenParCollaborateur} h/an par collaborateur ({impact.collaborateursConcernes} pers.)</small>
              </div>
              <div className="diag-kpi-box">
                <span>Valorisation théorique du temps</span>
                <strong>{fmtPdfInt(impact.valeurTempsAnnuel)} € / an</strong>
                <small>Capacité théorique, non assimilable d'office à une économie de trésorerie</small>
              </div>
              <div className="diag-kpi-box is-gold">
                <span>Statut ROI financier</span>
                <strong>{impact.roiPourcent !== null ? `${impact.roiPourcent} % (An 1)` : "En attente de chiffrage"}</strong>
                <small>{impact.roiStatutMessage}</small>
              </div>
            </div>

            <h3 style={{ marginTop: 22 }}>Trois scénarios comparables (hypothèses modifiables)</h3>
            <div className="packs">
              {impact.scenarios.map((sc, idx) => {
                const hyp = answers.hypotheses[idx] ?? DEFAULT_SCENARIO_HYPOTHESES[idx]!;
                return (
                  <article key={sc.id} className="card pack">
                    <span className="pack__n">{sc.id.toUpperCase()}</span>
                    <h3>{fmtPdfInt(sc.heuresLiberees)} h / an net</h3>
                    <p className="pack__goal">Capacité valorisée : {fmtPdfInt(sc.valeurCapaciteLiberee)} € ({sc.etpEquivalents} ETP)</p>
                    <p className="muted">Part brute : {sc.heuresBrutesAutomatisees} h | Temps résiduel & exceptions : -{sc.tempsResiduelEtExceptions} h</p>
                    <div className="fields" style={{ marginTop: 12 }}>
                      <label>
                        <span>Éligibilité (A) : {Math.round(hyp.tauxEligibiliteA * 100)} %</span>
                        <input
                          type="range"
                          min={10}
                          max={95}
                          step={5}
                          value={Math.round(hyp.tauxEligibiliteA * 100)}
                          onChange={(e) => {
                            const val = Number(e.target.value) / 100;
                            setAnswers((a) => ({
                              ...a,
                              hypotheses: a.hypotheses.map((h, i) => (i === idx ? { ...h, tauxEligibiliteA: val } : h)),
                            }));
                          }}
                        />
                      </label>
                      <label>
                        <span>Adoption équipe (U) : {Math.round(hyp.tauxAdoptionU * 100)} %</span>
                        <input
                          type="range"
                          min={30}
                          max={98}
                          step={5}
                          value={Math.round(hyp.tauxAdoptionU * 100)}
                          onChange={(e) => {
                            const val = Number(e.target.value) / 100;
                            setAnswers((a) => ({
                              ...a,
                              hypotheses: a.hypotheses.map((h, i) => (i === idx ? { ...h, tauxAdoptionU: val } : h)),
                            }));
                          }}
                        />
                      </label>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="grid2">
            <div className="card fields">
              <h3>Chiffrage des coûts du projet (optionnel)</h3>
              <label className="check">
                <input
                  type="checkbox"
                  checked={answers.coutsProjet.coutsConnus}
                  onChange={(e) => setAnswers((a) => ({ ...a, coutsProjet: { ...a.coutsProjet, coutsConnus: e.target.checked } }))}
                />
                <span>J'ai un budget ou un chiffrage estimatif pour ce projet</span>
              </label>
              {answers.coutsProjet.coutsConnus ? (
                <>
                  <div className="fields__row">
                    <label>
                      Audit & développement initial (€)
                      <input
                        type="number"
                        min={0}
                        value={answers.coutsProjet.developpementConfig}
                        onChange={(e) => setAnswers((a) => ({ ...a, coutsProjet: { ...a.coutsProjet, developpementConfig: Math.max(0, Number(e.target.value) || 0) } }))}
                      />
                    </label>
                    <label>
                      Intégration, données & formation (€)
                      <input
                        type="number"
                        min={0}
                        value={answers.coutsProjet.formationInitiale}
                        onChange={(e) => setAnswers((a) => ({ ...a, coutsProjet: { ...a.coutsProjet, formationInitiale: Math.max(0, Number(e.target.value) || 0) } }))}
                      />
                    </label>
                  </div>
                  <div className="fields__row">
                    <label>
                      Licences & API IA / an (€)
                      <input
                        type="number"
                        min={0}
                        value={answers.coutsProjet.licencesAnnuelles}
                        onChange={(e) => setAnswers((a) => ({ ...a, coutsProjet: { ...a.coutsProjet, licencesAnnuelles: Math.max(0, Number(e.target.value) || 0) } }))}
                      />
                    </label>
                    <label>
                      Maintenance & support / an (€)
                      <input
                        type="number"
                        min={0}
                        value={answers.coutsProjet.hebergementMaintenanceSupport}
                        onChange={(e) => setAnswers((a) => ({ ...a, coutsProjet: { ...a.coutsProjet, hebergementMaintenanceSupport: Math.max(0, Number(e.target.value) || 0) } }))}
                      />
                    </label>
                  </div>
                </>
              ) : (
                <p className="muted">Sans chiffrage connu, AXEM n'invente pas de coût ni de ROI artificiel : la mention réglementaire s'affiche clairement.</p>
              )}
            </div>

            <div className="card fields">
              <h3>Bénéfices financiers monétisables (optionnel)</h3>
              <label className="check">
                <input
                  type="checkbox"
                  checked={answers.beneficesMonetisables.beneficesDemontres}
                  onChange={(e) => setAnswers((a) => ({ ...a, beneficesMonetisables: { ...a.beneficesMonetisables, beneficesDemontres: e.target.checked } }))}
                />
                <span>Le temps libéré réduit réellement une dépense ou augmente le CA</span>
              </label>
              {answers.beneficesMonetisables.beneficesDemontres ? (
                <>
                  <div className="fields__row">
                    <label>
                      Heures supp. ou sous-traitance évitées (€/an)
                      <input
                        type="number"
                        min={0}
                        value={answers.beneficesMonetisables.heuresSuppEviteesEurAn}
                        onChange={(e) => setAnswers((a) => ({ ...a, beneficesMonetisables: { ...a.beneficesMonetisables, heuresSuppEviteesEurAn: Math.max(0, Number(e.target.value) || 0) } }))}
                      />
                    </label>
                    <label>
                      Capacité / CA additionnel défendable (€/an)
                      <input
                        type="number"
                        min={0}
                        value={answers.beneficesMonetisables.capaciteAdditionnelleEurAn}
                        onChange={(e) => setAnswers((a) => ({ ...a, beneficesMonetisables: { ...a.beneficesMonetisables, capaciteAdditionnelleEurAn: Math.max(0, Number(e.target.value) || 0) } }))}
                      />
                    </label>
                  </div>
                  <label>
                    Coûts d'erreurs ou recrutements évités (€/an)
                    <input
                      type="number"
                      min={0}
                      value={answers.beneficesMonetisables.erreursEviteesEurAn}
                      onChange={(e) => setAnswers((a) => ({ ...a, beneficesMonetisables: { ...a.beneficesMonetisables, erreursEviteesEurAn: Math.max(0, Number(e.target.value) || 0) } }))}
                    />
                  </label>
                </>
              ) : (
                <p className="muted">Sans économie de trésorerie démontrée, seule la valeur de capacité récupérée est affichée.</p>
              )}
            </div>
          </section>

          <div className="result__actions">
            <button type="button" className="btn btn--ghost" onClick={() => setStep(2)}>
              &lt;- Modifier les processus
            </button>
            <button type="button" className="btn" onClick={() => setStep(4)}>
              Étape 4 : Évaluation, Rapport & PDF -&gt;
            </button>
          </div>
        </div>
      )}

      {/* ÉTAPE 4 : ÉVALUATION, KPIs AVANT/APRÈS, RAPPORT 7 SECTIONS, PDF & RDV */}
      {step === 4 && (
        <div className="stack">
          <section className="card">
            <h2>4. Évaluation par tâche & priorisation</h2>
            <div className="packs">
              {report.taskEvaluations.map((t) => (
                <article key={t.taskId} className="diag-eval-card">
                  <div className="diag-head-row">
                    <span className="pill">{t.prioriteNiveau}</span>
                    <small>{fmtPdfInt(t.heuresAnnuelles)} h/an - Faisabilité {t.scoreFaisabilite}/100</small>
                  </div>
                  <h3>{t.taskName}</h3>
                  <p className="gold">{t.categorie}</p>
                  <p><strong>Problème :</strong> {t.problemeIdentifie}</p>
                  <p><strong>Solution ({t.technologie}) :</strong> {t.solutionEnvisagee}</p>
                  <p className="muted"><strong>Validation humaine :</strong> {t.validationHumaineTexte}</p>
                  <p className="muted"><strong>Pourquoi cette priorité :</strong> {t.justificationPriorite}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>Indicateurs de performance Avant / Après</h2>
            <div className="diag-table-wrap">
              <table className="diag-table">
                <thead>
                  <tr>
                    <th>Indicateur</th>
                    <th>Valeur initiale</th>
                    <th>Objectif cible</th>
                    <th>Mesuré</th>
                    <th>Fréquence & source</th>
                  </tr>
                </thead>
                <tbody>
                  {report.kpisSuivi.map((k) => (
                    <tr key={k.indicateur}>
                      <td>{k.indicateur}</td>
                      <td>{k.valeurInitiale}</td>
                      <td className="gold">{k.objectif}</td>
                      <td>{k.valeurMesuree}</td>
                      <td>{k.dateMesure} ({k.sourceDonnees})</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>Synthèse structurée AXEM IMPACT-360 (7 volets)</h2>
            <div className="diag-sections-grid">
              {report.rapportSections.map((sec) => (
                <article key={sec.numero} className="diag-report-sec">
                  <h3>{sec.numero}. {sec.titre}</h3>
                  <ul>
                    {sec.contenu.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <div className="result__actions">
              <button type="button" className="btn" onClick={handleDownloadPdf} disabled={busy}>
                {busy ? "Préparation du PDF..." : "Télécharger la synthèse PDF (1 page)"}
              </button>
              {pdfUrl && (
                <>
                  <a href={pdfUrl} download={pdfFilename} className="btn btn--ghost">
                    Enregistrer {pdfFilename}
                  </a>
                  <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                    Ouvrir le PDF
                  </a>
                </>
              )}
              <a href={CAL_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                Prendre un RDV 30 min sur Cal.com
              </a>
              <Link to="/consolid3" className="btn btn--ghost">
                Comparer les 3 formules
              </Link>
              <button type="button" className="btn btn--ghost" onClick={() => setStep(3)}>
                &lt;- Ajuster les hypothèses
              </button>
            </div>
            {errorMsg && <p className="case-msg" style={{ marginTop: 12 }}>{errorMsg}</p>}
            {statusMsg && <p className="gold" style={{ marginTop: 12 }}>{statusMsg}</p>}
          </section>

          <form className="card fields" onSubmit={handleSubmit}>
            <h2>Recevoir ou transmettre votre dossier à AXEM</h2>
            <div className="fields__row">
              <label>
                Votre nom complet
                <input type="text" required value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Claire Martin" />
              </label>
              <label>
                Entreprise
                <input type="text" required value={entreprise || answers.entrepriseNom} onChange={(e) => setEntreprise(e.target.value)} placeholder="Menuiserie Lambert" />
              </label>
            </div>
            <div className="fields__row">
              <label>
                E-mail professionnel
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nom@entreprise.fr" />
              </label>
              <label>
                Téléphone (optionnel)
                <input type="tel" value={tel} onChange={(e) => setTel(e.target.value)} placeholder="06 00 00 00 00" />
              </label>
            </div>

            <div className="choices choices--2">
              <button type="button" className={`choice ${modeConversion === "rdv" ? "is-on" : ""}`} onClick={() => setModeConversion("rdv")}>
                Demander un rendez-vous (créneau indicatif ou Cal.com)
              </button>
              <button type="button" className={`choice ${modeConversion === "synthese" ? "is-on" : ""}`} onClick={() => setModeConversion("synthese")}>
                Transmettre la synthèse sans rendez-vous immédiat
              </button>
            </div>

            {modeConversion === "rdv" && (
              <div className="fields__row">
                <label>
                  Date souhaitée
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </label>
                <label>
                  Créneau
                  <select value={creneau} onChange={(e) => setCreneau(e.target.value)}>
                    <option value="09:30">09:30</option>
                    <option value="10:30">10:30</option>
                    <option value="14:00">14:00</option>
                    <option value="16:30">16:30</option>
                  </select>
                </label>
                <label>
                  Canal
                  <select value={canal} onChange={(e) => setCanal(e.target.value)}>
                    <option value="Visioconférence">Visioconférence</option>
                    <option value="Téléphone">Téléphone</option>
                    <option value="Sur site">Sur site</option>
                  </select>
                </label>
              </div>
            )}

            <label>
              Précisions complémentaires (optionnel)
              <textarea rows={2} value={besoin} onChange={(e) => setBesoin(e.target.value)} placeholder="Contexte particulier, contraintes outils ou échéances..." />
            </label>

            {errorMsg && <p className="case-msg">{errorMsg}</p>}
            {statusMsg && <p className="gold">{statusMsg}</p>}

            <div className="result__actions">
              <button type="submit" className="btn" disabled={busy}>
                {busy ? "Envoi en cours..." : `Transmettre le diagnostic + PDF à ${AXEM_EMAIL}`}
              </button>
              {modeConversion === "rdv" && (
                <button type="button" className="btn btn--ghost" onClick={handleDownloadIcs}>
                  Exporter l'invitation (.ics)
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </SiteShell>
  );
}
