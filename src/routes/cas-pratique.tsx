import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { CAL_BOOKING_URL, SiteShell } from "@/components/SiteShell";

export const Route = createFileRoute("/cas-pratique")({
  head: () => ({
    meta: [
      { title: "Cas pratique : Lundi, 8 h 57 - AXEM IMPACT-360" },
      { name: "description", content: "Simulation concrète : 3 tâches à la main vs relecture de brouillons IA, puis estimation de votre propre processus." },
    ],
  }),
  component: CasPratique,
});

type Phase =
  | "intro"
  | "manual-1"
  | "manual-2"
  | "manual-3"
  | "bridge"
  | "ai-0"
  | "ai-1"
  | "ai-2"
  | "result"
  | "you";

const DRAFTS = [
  {
    name: "Le devis",
    src: "Demande : 20 tabourets à 40 €, remise de 10 % dès 10 pièces.",
    txt: "Bonjour M. Faure, voici votre devis : 20 tabourets, total 760 € après remise. Bien à vous.",
    bad: true,
    fixedTxt: "Bonjour M. Faure, voici votre devis : 20 tabourets, total 720 € après remise. Bien à vous.",
  },
  {
    name: "La relance",
    src: "Facture de 540 € du Garage Petit, échue le 30 avril, non payée au 4 mai.",
    txt: "Bonjour, sauf erreur de notre part, la facture de 540 € échue le 30 avril reste à régler. Merci d'avance.",
    bad: false,
    fixedTxt: "",
  },
  {
    name: "Le compte rendu",
    src: "Notes : « Léa commande le vernis. Paul confirme la pose mardi. »",
    txt: "À faire : Léa commande le vernis. Paul confirme la pose de mardi.",
    bad: false,
    fixedTxt: "",
  },
] as const;

function CasPratique() {
  const [phase, setPhase] = useState<Phase>("intro");
  const startRef = useRef<number>(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [manualSec, setManualSec] = useState(0);
  const [aiSec, setAiSec] = useState(0);
  const [errs, setErrs] = useState(0);
  const [msg, setMsg] = useState("");
  const [devisInput, setDevisInput] = useState("");

  // Phase IA
  const [caught, setCaught] = useState(false);
  const [draftCorrected, setDraftCorrected] = useState(false);
  const [typedLen, setTypedLen] = useState(0);

  // Calculateur personnel
  const [freq, setFreq] = useState(15);
  const [manualMin, setManualMin] = useState(15);
  const [reviewMin, setReviewMin] = useState(5);
  const [variability, setVariability] = useState<"same" | "diff">("same");

  useEffect(() => {
    const running = phase.startsWith("manual-") || phase.startsWith("ai-");
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed(Math.round((Date.now() - startRef.current) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (!phase.startsWith("ai-")) return;
    const idx = Number(phase.split("-")[1]);
    const full = DRAFTS[idx]?.txt ?? "";
    setDraftCorrected(false);
    setMsg("");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedLen(full.length);
      return;
    }
    setTypedLen(0);
    const id = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev + 3 >= full.length) {
          window.clearInterval(id);
          return full.length;
        }
        return prev + 3;
      });
    }, 15);
    return () => window.clearInterval(id);
  }, [phase]);

  const startManual = () => {
    startRef.current = Date.now();
    setElapsed(0);
    setErrs(0);
    setMsg("");
    setDevisInput("");
    setPhase("manual-1");
  };

  const startAi = () => {
    startRef.current = Date.now();
    setElapsed(0);
    setCaught(false);
    setMsg("");
    setPhase("ai-0");
  };

  const currentDraftIdx = phase.startsWith("ai-") ? Number(phase.split("-")[1]) : 0;
  const currentDraft = DRAFTS[currentDraftIdx]!;
  const displayedDraftText = draftCorrected && currentDraft.fixedTxt ? currentDraft.fixedTxt : currentDraft.txt.slice(0, typedLen);

  const monthlyHours = Math.round((Math.max(0, manualMin - reviewMin) * freq * 4) / 60);
  const verdict =
    monthlyHours < 3
      ? { title: "Pas besoin d'un projet IA.", body: "Un bon modèle de document suffit sans doute. Autant le savoir avant d'investir." }
      : variability === "same"
        ? { title: "Un outil à construire ensemble.", body: "Une tâche répétitive se prête à l'automatisation, avec votre validation humaine avant envoi." }
        : { title: "Former votre équipe d'abord.", body: "Quand chaque cas diffère, ce sont vos équipes qui doivent savoir utiliser l'IA sur vos propres dossiers." };

  return (
    <SiteShell
      eyebrow="Cas pratique interactif - Menuiserie Lambert"
      title={phase === "intro" ? "Lundi, 8 h 57." : phase === "you" ? "Votre corvée, vos chiffres." : "De l'exécution manuelle à la supervision IA."}
      lead="Rendre l'IA simple, rentable et actionnable : expérimentez en 60 secondes pourquoi la validation humaine reste indispensable."
    >
      {phase === "intro" && (
        <section className="card case-card">
          <p className="case-lead">
            Vous dirigez la Menuiserie Lambert. Avant votre réunion, trois corvées : <strong>un devis, une relance, un compte rendu</strong>.
          </p>
          <p className="muted">Faites-les d'abord à la main. Le chrono tourne. Aucune donnée n'est enregistrée.</p>
          <div className="result__actions">
            <button type="button" className="btn" onClick={startManual}>
              Commencer mon lundi -&gt;
            </button>
          </div>
        </section>
      )}

      {phase === "manual-1" && (
        <section className="card case-card">
          <div className="case-head">
            <span>À la main - 1 / 3</span>
            <strong>{elapsed} s</strong>
          </div>
          <h2>Le devis</h2>
          <p>« Bonjour, il nous faudrait <strong>14 étagères en chêne</strong>. » - Mme Roux</p>
          <p className="muted">Tarif : <strong>85 € l'unité</strong>. Remise de <strong>10 %</strong> à partir de 10 pièces.</p>
          <label className="case-label" htmlFor="devis-calc">Total à facturer, en euros (€)</label>
          <input
            id="devis-calc"
            type="number"
            inputMode="decimal"
            value={devisInput}
            onChange={(e) => setDevisInput(e.target.value)}
            placeholder="Ex. 1071"
          />
          {msg && <p className="case-msg">{msg}</p>}
          <div className="result__actions">
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (Number(devisInput) === 1071) {
                  setMsg("");
                  setPhase("manual-2");
                } else {
                  setErrs((e) => e + 1);
                  setMsg("Ce total est faux. Mme Roux attend, recomptez.");
                }
              }}
            >
              Envoyer le devis
            </button>
          </div>
        </section>
      )}

      {phase === "manual-2" && (
        <section className="card case-card">
          <div className="case-head">
            <span>À la main - 2 / 3</span>
            <strong>{elapsed} s</strong>
          </div>
          <h2>La relance</h2>
          <p>Nous sommes le <strong>27 avril</strong>. Quelle facture faut-il relancer ?</p>
          <div className="case-opts">
            {[
              "Garage Petit - échéance 30 avril - non payée",
              "École Jaurès - échéance 2 avril - payée",
              "Hôtel du Parc - échéance 12 avril - non payée",
              "Cabinet Morel - échéance 5 mai - non payée",
              "Boulangerie Noé - échéance 20 avril - payée",
            ].map((label, i) => (
              <button
                key={label}
                type="button"
                className="choice case-opt"
                onClick={() => {
                  if (i === 2) {
                    setMsg("");
                    setPhase("manual-3");
                  } else {
                    setErrs((e) => e + 1);
                    setMsg("Pas celle-là. Regardez la date et le statut de paiement.");
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {msg && <p className="case-msg">{msg}</p>}
        </section>
      )}

      {phase === "manual-3" && (
        <section className="card case-card">
          <div className="case-head">
            <span>À la main - 3 / 3</span>
            <strong>{elapsed} s</strong>
          </div>
          <h2>Le compte rendu</h2>
          <p>
            Notes de vendredi : « Chantier Roux décalé. Karim devait appeler le fournisseur mais il est en congé, <strong>Léa reprend</strong>. Paul fait le planning. Voir aussi la camionnette (Paul ?) non, c'est moi. »
          </p>
          <p>Qui appelle le fournisseur ?</p>
          <div className="case-opts">
            {["Karim", "Léa", "Paul", "Vous"].map((name, i) => (
              <button
                key={name}
                type="button"
                className="choice case-opt"
                onClick={() => {
                  if (i === 1) {
                    setManualSec(Math.round((Date.now() - startRef.current) / 1000));
                    setMsg("");
                    setPhase("bridge");
                  } else {
                    setErrs((e) => e + 1);
                    setMsg("Relisez les notes attentivement.");
                  }
                }}
              >
                {name}
              </button>
            ))}
          </div>
          {msg && <p className="case-msg">{msg}</p>}
        </section>
      )}

      {phase === "bridge" && (
        <section className="card case-card">
          <h2>
            Fait en <span className="gold">{manualSec} secondes</span>
            {errs ? `, avec ${errs} erreur${errs > 1 ? "s" : ""}` : ""}.
          </h2>
          <p>
            Même lundi, semaine suivante. Cette fois, l'IA prépare les trois brouillons. <strong>Vous relisez, puis vous validez.</strong> Rien ne part sans votre accord.
          </p>
          <div className="result__actions">
            <button type="button" className="btn" onClick={startAi}>
              Passer avec l'IA -&gt;
            </button>
          </div>
        </section>
      )}

      {phase.startsWith("ai-") && (
        <section className="card case-card">
          <div className="case-head">
            <span>Avec l'IA - {currentDraftIdx + 1} / 3</span>
            <strong>{elapsed} s</strong>
          </div>
          <h2>{currentDraft.name}</h2>
          <p className="muted">{currentDraft.src}</p>
          <div className="case-draft">
            <small>Brouillon préparé par l'IA</small>
            <p>{displayedDraftText}</p>
          </div>
          {msg && <p className="case-msg">{msg}</p>}
          <div className="result__actions">
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (currentDraftIdx < 2) {
                  setPhase(`ai-${currentDraftIdx + 1}` as Phase);
                } else {
                  setAiSec(Math.round((Date.now() - startRef.current) / 1000));
                  setPhase("result");
                }
              }}
            >
              {draftCorrected ? "Envoyer la version corrigée" : "Valider et envoyer"}
            </button>
            {!draftCorrected && (
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  if (currentDraft.bad) {
                    setCaught(true);
                    setDraftCorrected(true);
                    setMsg("Bien vu : 20 x 40 € moins 10 % font 720 €, pas 760 €. Corrigé.");
                  } else {
                    setMsg("Ce brouillon est juste. Vous pouvez le valider.");
                  }
                }}
              >
                Il y a une erreur
              </button>
            )}
          </div>
        </section>
      )}

      {phase === "result" && (
        <section className="card case-card">
          <div className="case-duo">
            <div className="case-stat">
              <strong>{manualSec} s</strong>
              <span>à la main</span>
            </div>
            <div className="case-stat is-gold">
              <strong>{aiSec} s</strong>
              <span>avec l'IA et votre relecture</span>
            </div>
          </div>
          <h2>{caught ? "Vous avez repéré le piège." : "Vous avez envoyé un devis faux."}</h2>
          <p>
            {caught
              ? "L'IA prépare vite, mais elle peut se tromper. Votre équipe doit savoir où regarder."
              : "M. Faure a reçu 760 € au lieu de 720 €. L'IA allait vite, et elle s'est trompée."}
          </p>
          <p><strong>Un outil ne suffit pas : il faut une équipe formée qui s'en sert.</strong></p>
          <p className="muted">Temps mesurés sur ce cas pratique avec brouillons préparés. Ce n'est pas une promesse de gain.</p>
          <div className="result__actions">
            <button type="button" className="btn" onClick={() => setPhase("you")}>
              Et chez vous ? -&gt;
            </button>
          </div>
        </section>
      )}

      {phase === "you" && (
        <div className="grid2">
          <section className="card case-card">
            <h2>Votre corvée, vos chiffres.</h2>
            <div className="fields">
              <label>
                <span>Elle revient : <strong>{freq} fois par semaine</strong></span>
                <input type="range" min={1} max={100} value={freq} onChange={(e) => setFreq(Number(e.target.value))} />
              </label>
              <label>
                <span>Elle prend : <strong>{manualMin} minutes à la main</strong></span>
                <input type="range" min={2} max={90} value={manualMin} onChange={(e) => setManualMin(Number(e.target.value))} />
              </label>
              <label>
                <span>Avec un brouillon préparé, relire prendrait : <strong>{reviewMin} minutes</strong> (votre hypothèse)</span>
                <input type="range" min={1} max={60} value={reviewMin} onChange={(e) => setReviewMin(Number(e.target.value))} />
              </label>
              <label>
                <span>Et d'une fois à l'autre ?</span>
                <select value={variability} onChange={(e) => setVariability(e.target.value as "same" | "diff")}>
                  <option value="same">Elle se ressemble beaucoup</option>
                  <option value="diff">Chaque cas est différent</option>
                </select>
              </label>
            </div>
          </section>

          <section className="card result">
            <p className="eyebrow">Estimation mensuelle (4 semaines)</p>
            <div className="case-big">{monthlyHours} h</div>
            <p className="muted">récupérables par mois environ, selon vos hypothèses.</p>
            <h2>{verdict.title}</h2>
            <p>{verdict.body}</p>
            <div className="result__actions">
              <Link to="/diagnostic" className="btn">
                Lancer le diagnostic complet -&gt;
              </Link>
              <a href={CAL_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
                Prendre un rendez-vous (30 min)
              </a>
              <button type="button" className="btn btn--ghost" onClick={() => setPhase("intro")}>
                Rejouer
              </button>
            </div>
          </section>
        </div>
      )}
    </SiteShell>
  );
}
