import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";
import { PACKS } from "@/lib/diagnostic";

export const Route = createFileRoute("/consolid3")({
  head: () => ({
    meta: [
      { title: "Consolid3 - les 3 packs AXEM IMPACT-360" },
      { name: "description", content: "AXEM Essential, Performance et Strategic : continuité, optimisation IA et partenariat stratégique." },
    ],
  }),
  component: Consolid3,
});

const PACK_DETAILS: Record<string, { budget: string; ideal: string }> = {
  essential: { budget: "À partir de 300 € / mois + mise en place", ideal: "Sécuriser l'existant et automatiser les premiers flux critiques." },
  performance: { budget: "À partir de 530 € / mois + mise en place", ideal: "Mesurer l'adoption, libérer des heures et suivre le ROI." },
  strategic: { budget: "À partir de 1 040 € / mois + cadrage", ideal: "Piloter une feuille de route IA complète avec gouvernance." },
};

function Consolid3() {
  return (
    <SiteShell eyebrow="Consolid3" title="Trois packs pour consolider et automatiser votre projet" lead="Chaque pack reprend le précédent et va plus loin : de la continuité opérationnelle au partenariat stratégique IA.">
      <div className="packs">
        {PACKS.map((p, i) => {
          const extra = PACK_DETAILS[p.id];
          return (
            <article key={p.id} className="card pack">
              <span className="pack__n">0{i + 1}</span>
              <h2>{p.name}</h2>
              <p className="pack__goal">{p.goal}</p>
              <p>{p.includes}</p>
              {extra && (
                <>
                  <p className="pack__ideal">{extra.ideal}</p>
                  <p className="pack__budget">{extra.budget}</p>
                </>
              )}
            </article>
          );
        })}
      </div>
      <div className="result__actions">
        <Link to="/diagnostic" className="btn">
          Calculer mon ROI & trouver mon pack →
        </Link>
        <Link to="/portail" className="btn btn--ghost">
          Accéder au portail client
        </Link>
      </div>
    </SiteShell>
  );
}
