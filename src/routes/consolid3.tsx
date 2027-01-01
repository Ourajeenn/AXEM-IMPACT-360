import { createFileRoute, Link } from "@tanstack/react-router";
import { CAL_BOOKING_URL, SiteShell } from "@/components/SiteShell";
import { PACKS } from "@/lib/diagnostic";

export const Route = createFileRoute("/consolid3")({
  head: () => ({
    meta: [
      { title: "Consolid3 - les 3 formules AXEM IMPACT-360" },
      { name: "description", content: "Formules Essentiel, Performance et Partenaire : structurer, automatiser et piloter durablement l'IA en entreprise." },
    ],
  }),
  component: Consolid3,
});

function Consolid3() {
  return (
    <SiteShell
      eyebrow="Consolid3 - Notre accompagnement"
      title="Trois formules pour faire de l'IA un levier durable."
      lead="De la prise en main initiale au pilotage évolutif de votre feuille de route, chaque formule reprend la précédente selon votre niveau de maturité et votre périmètre contractuel."
    >
      <div className="packs">
        {PACKS.map((p) => (
          <article key={p.id} className="card pack">
            <span className="pack__n">FORMULE {p.num}</span>
            <h2>{p.shortName}</h2>
            <p className="pack__goal">{p.goal}</p>
            <ul className="pack__bullets">
              {p.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <div className="result__actions">
        <Link to="/diagnostic" className="btn">
          Réaliser mon diagnostic IA -&gt;
        </Link>
        <a href={CAL_BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
          Échanger 30 min avec AXEM
        </a>
        <Link to="/cas-pratique" className="btn btn--ghost">
          Tester le cas pratique
        </Link>
      </div>
    </SiteShell>
  );
}
