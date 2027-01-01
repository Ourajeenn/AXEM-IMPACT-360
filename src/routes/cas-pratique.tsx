import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { CAL_BOOKING_URL } from "@/components/SiteShell";

export const Route = createFileRoute("/cas-pratique")({
  head: () => ({
    meta: [
      { title: "Lundi, 8 h 57 - AXEM IMPACT-360" },
      { name: "description", content: "Rendre l'IA simple, rentable et actionnable. Cas pratique : à la main vs avec l'IA et votre relecture." },
    ],
  }),
  component: CasPratique,
});

type Phase = "intro" | "manual-1" | "manual-2" | "manual-3" | "bridge" | "ai-0" | "ai-1" | "ai-2" | "result" | "you";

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

  const [caught, setCaught] = useState(false);
  const [draftCorrected, setDraftCorrected] = useState(false);
  const [typedLen, setTypedLen] = useState(0);

  const [nVal, setNVal] = useState(15);
  const [dVal, setDVal] = useState(15);
  const [rVal, setRVal] = useState(5);
  const [kind, setKind] = useState<"same" | "diff">("same");

  useEffect(() => {
    const running = phase.startsWith("manual-") || phase.startsWith("ai-");
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed(Math.round((Date.now() - startRef.current) / 1000));
    }, 300);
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

  const idx = phase.startsWith("ai-") ? Number(phase.split("-")[1]) : 0;
  const draft = DRAFTS[idx]!;
  const draftText = draftCorrected && draft.fixedTxt ? draft.fixedTxt : draft.txt.slice(0, typedLen);

  const g = Math.max(0, ((dVal - rVal) * nVal * 4) / 60);
  const h = Math.round(g);
  const [v, w] =
    g < 3
      ? ["Pas besoin d'un projet IA.", "Un bon modèle de document suffit sans doute. Autant le savoir avant de payer."]
      : kind === "same"
        ? ["Un outil à construire ensemble.", "Une tâche répétitive se prête à l'automatisation, avec votre validation avant envoi."]
        : ["Former votre équipe d'abord.", "Quand chaque cas diffère, ce sont vos équipes qui doivent savoir s'en servir, sur vos propres dossiers."];

  return (
    <div className="cp-shell">
      <header className="cp-header">
        <div className="cp-header__left">
          <Link to="/" className="cp-logo">
            AXEM <sup>IMPACT-360</sup>
          </Link>
          <span>Rendre l'IA simple, rentable et actionnable.</span>
        </div>
        <div className="cp-header__nav">
          <Link to="/" className="cp-back">
            &lt;- Retour au site
          </Link>
          <Link to="/diagnostic" className="cp-back">
            Diagnostic complet -&gt;
          </Link>
        </div>
      </header>

      <main className="cp-main" aria-live="polite">
        {phase === "intro" && (
          <>
            <h1>
              Lundi,
              <br />
              <em>8 h 57.</em>
            </h1>
            <p>Vous dirigez la Menuiserie Lambert. Avant votre réunion, trois corvées : un devis, une relance, un compte rendu.</p>
            <p>Faites-les d'abord à la main. Le chrono tourne.</p>
            <button type="button" className="cp-btn" onClick={startManual}>
              Commencer mon lundi
            </button>
          </>
        )}

        {phase === "manual-1" && (
          <>
            <div className="cp-tag">
              <span>À la main · 1/3</span>
              <span>{elapsed} s</span>
            </div>
            <div className="cp-card">
              <h2>Le devis</h2>
              <p>
                « Bonjour, il nous faudrait <b>14 étagères en chêne</b>. » - Mme Roux
              </p>
              <p>
                Tarif : <b>85 € l'unité</b>. Remise de <b>10 %</b> à partir de 10 pièces.
              </p>
              <label htmlFor="cp-devis">Total à facturer, en euros</label>
              <input
                id="cp-devis"
                type="number"
                inputMode="decimal"
                value={devisInput}
                onChange={(e) => setDevisInput(e.target.value)}
              />
              <button
                type="button"
                className="cp-btn"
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
              <p className="cp-msg">{msg}</p>
            </div>
          </>
        )}

        {phase === "manual-2" && (
          <>
            <div className="cp-tag">
              <span>À la main · 2/3</span>
              <span>{elapsed} s</span>
            </div>
            <div className="cp-card">
              <h2>La relance</h2>
              <p>
                Nous sommes le <b>27 avril</b>. Quelle facture faut-il relancer ?
              </p>
              {[
                "Garage Petit · échéance 30 avril · non payée",
                "École Jaurès · échéance 2 avril · payée",
                "Hôtel du Parc · échéance 12 avril · non payée",
                "Cabinet Morel · échéance 5 mai · non payée",
                "Boulangerie Noé · échéance 20 avril · payée",
              ].map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  className="cp-btn cp-opt"
                  onClick={() => {
                    if (i === 2) {
                      setMsg("");
                      setPhase("manual-3");
                    } else {
                      setErrs((e) => e + 1);
                      setMsg("Pas celle-là. Regardez la date et le paiement.");
                    }
                  }}
                >
                  {opt}
                </button>
              ))}
              <p className="cp-msg">{msg}</p>
            </div>
          </>
        )}

        {phase === "manual-3" && (
          <>
            <div className="cp-tag">
              <span>À la main · 3/3</span>
              <span>{elapsed} s</span>
            </div>
            <div className="cp-card">
              <h2>Le compte rendu</h2>
              <p>
                Notes de vendredi : « Chantier Roux décalé. Karim devait appeler le fournisseur mais il est en congé, <b>Léa reprend</b>. Paul fait le planning. Voir aussi la camionnette (Paul ?) non, c'est moi. »
              </p>
              <p>Qui appelle le fournisseur ?</p>
              {["Karim", "Léa", "Paul", "Vous"].map((opt, i) => (
                <button
                  key={opt}
                  type="button"
                  className="cp-btn cp-opt"
                  onClick={() => {
                    if (i === 1) {
                      setManualSec(Math.round((Date.now() - startRef.current) / 1000));
                      setMsg("");
                      setPhase("bridge");
                    } else {
                      setErrs((e) => e + 1);
                      setMsg("Relisez les notes.");
                    }
                  }}
                >
                  {opt}
                </button>
              ))}
              <p className="cp-msg">{msg}</p>
            </div>
          </>
        )}

        {phase === "bridge" && (
          <>
            <h2>
              Fait en <em>{manualSec} secondes</em>
              {errs ? `, avec ${errs} erreur${errs > 1 ? "s" : ""}` : ""}.
            </h2>
            <p>
              Même lundi, semaine suivante. Cette fois, l'IA prépare les trois brouillons. <b>Vous relisez, puis vous validez.</b> Rien ne part sans votre accord.
            </p>
            <button type="button" className="cp-btn" onClick={startAi}>
              Passer avec l'IA
            </button>
          </>
        )}

        {phase.startsWith("ai-") && (
          <>
            <div className="cp-tag">
              <span>Avec l'IA · {idx + 1}/3</span>
              <span>{elapsed} s</span>
            </div>
            <div className="cp-card">
              <h2>{draft.name}</h2>
              <p>
                <small>{draft.src}</small>
              </p>
              <hr className="cp-hr" />
              <p>
                <b>Brouillon de l'IA</b>
                <br />
                <span>{draftText}</span>
              </p>
              <div className="cp-actions">
                <button
                  type="button"
                  className="cp-btn"
                  onClick={() => {
                    if (idx < 2) {
                      setPhase(`ai-${idx + 1}` as Phase);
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
                    className="cp-btn cp-btn--alt"
                    onClick={() => {
                      if (draft.bad) {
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
              <p className="cp-msg">{msg}</p>
            </div>
          </>
        )}

        {phase === "result" && (
          <>
            <div className="cp-duo">
              <div>
                <div className="cp-big cp-big--ink">{manualSec} s</div>
                <span>à la main</span>
              </div>
              <div>
                <div className="cp-big">{aiSec} s</div>
                <span>avec l'IA et votre relecture</span>
              </div>
            </div>
            <div className="cp-card">
              <h2>{caught ? <>Vous avez <em>repéré le piège.</em></> : <>Vous avez envoyé <em>un devis faux.</em></>}</h2>
              <p>
                {caught
                  ? "L'IA prépare vite, mais elle peut se tromper. Votre équipe doit savoir où regarder."
                  : "M. Faure a reçu 760 € au lieu de 720 €. L'IA allait vite, et elle s'est trompée."}
              </p>
              <p>
                <b>Un outil ne suffit pas : il faut une équipe formée qui s'en sert.</b>
              </p>
            </div>
            <p>
              <small>Temps mesurés sur ce jeu, avec des brouillons écrits à l'avance. Ce n'est pas une promesse de gain.</small>
            </p>
            <button type="button" className="cp-btn" onClick={() => setPhase("you")}>
              Et chez vous ?
            </button>
          </>
        )}

        {phase === "you" && (
          <>
            <h2>
              Votre corvée, <em>vos chiffres.</em>
            </h2>
            <div className="cp-card">
              <label htmlFor="cp-n">
                Elle revient : <output>{nVal}</output> fois par semaine
              </label>
              <input id="cp-n" type="range" min={1} max={100} value={nVal} onChange={(e) => setNVal(Number(e.target.value))} />

              <label htmlFor="cp-d">
                Elle prend : <output>{dVal}</output> minutes à la main
              </label>
              <input id="cp-d" type="range" min={2} max={90} value={dVal} onChange={(e) => setDVal(Number(e.target.value))} />

              <label htmlFor="cp-r">
                Avec un brouillon préparé, relire prendrait : <output>{rVal}</output> minutes (votre hypothèse)
              </label>
              <input id="cp-r" type="range" min={1} max={60} value={rVal} onChange={(e) => setRVal(Number(e.target.value))} />

              <label htmlFor="cp-k">Et d'une fois à l'autre ?</label>
              <select id="cp-k" value={kind} onChange={(e) => setKind(e.target.value as "same" | "diff")}>
                <option value="same">Elle se ressemble beaucoup</option>
                <option value="diff">Chaque cas est différent</option>
              </select>
            </div>

            <div className="cp-card" aria-live="polite">
              <div className="cp-big">{h} h</div>
              <p>récupérables par mois environ, selon vos hypothèses (4 semaines).</p>
              <h2>{v}</h2>
              <p>{w}</p>
              <div className="cp-actions">
                <a className="cp-btn" href={CAL_BOOKING_URL} target="_blank" rel="noopener noreferrer">
                  Prendre rendez-vous avec AXEM
                </a>
                <Link className="cp-btn cp-btn--alt" to="/diagnostic">
                  Lancer mon diagnostic ROI
                </Link>
              </div>
            </div>
            <button type="button" className="cp-btn cp-btn--alt" onClick={() => setPhase("intro")}>
              Rejouer
            </button>
          </>
        )}
      </main>

      <footer className="cp-footer">
        <span>Entreprise et données fictives de démonstration. Rien n'est enregistré ni envoyé.</span>
      </footer>
    </div>
  );
}
