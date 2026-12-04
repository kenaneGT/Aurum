import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { fcfa, RISK, STATUS } from "../lib/format";
import type { Prod } from "./Catalogue";

type Detail = { id: string; name: string; sector: string; city: string; description: string; use_of_funds: string[] | null; risks: string | null; status: string; investment_products: Prod[]; project_documents: { name: string }[] };

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: p, error, loading } = useAsync(async () => {
    const { data, error } = await supabase.from("projects")
      .select("id,name,sector,city,description,use_of_funds,risks,status,investment_products(*),project_documents(name)").eq("slug", slug).maybeSingle();
    if (error) throw error;
    return data as unknown as Detail | null;
  }, [slug]);
  if (loading) return <p className="k">Chargement…</p>;
  if (error || !p) return <><Link to="/projets" className="k">← Projets</Link><p className="mt-4">Projet introuvable.</p></>;
  const pr = p.investment_products[0];
  return (
    <>
      <Link to="/projets" className="k">← Projets</Link>
      <h1 className="mt-3 text-[26px] font-semibold leading-tight">{p.name}</h1>
      <div className="k mt-1">{p.sector} · {p.city} · {STATUS[p.status]}</div>
      <p className="mt-3 text-[15px]">{p.description}</p>
      {pr && <div className="mt-4 ambient grid grid-cols-2 gap-3 p-4">
        <div><div className="k">Durée</div><div className="mt-0.5 font-medium">{pr.duration_days} jours</div></div>
        <div><div className="k">Rendement prévisionnel *</div><div className="mt-0.5 font-medium text-au">{pr.forecast_rate_pct} %</div></div>
        <div><div className="k">Montant minimum</div><div className="mt-0.5 font-medium">{fcfa(pr.min_amount)}</div></div>
        <div><div className="k">Montant maximum</div><div className="mt-0.5 font-medium">{fcfa(pr.max_amount)}</div></div>
        <div><div className="k">Niveau de risque</div><div className="mt-0.5 font-medium">{RISK[pr.risk_level]}</div></div>
        <div><div className="k">Rémunération</div><div className="mt-0.5 font-medium">{pr.remuneration_type}</div></div>
      </div>}
      {pr && <p className="k mt-3 text-[13px]">{pr.distribution_terms}. Sortie : {pr.exit_conditions}.</p>}
      {p.use_of_funds?.length ? <><h2 className="sec">UTILISATION DES FONDS</h2><ul className="mt-2 list-disc pl-5 text-sm text-mu">{p.use_of_funds.map((u) => <li key={u}>{u}</li>)}</ul></> : null}
      {p.project_documents.length ? <><h2 className="sec">DOCUMENTS JUSTIFICATIFS</h2><ul className="mt-2 list-disc pl-5 text-sm text-mu">{p.project_documents.map((d) => <li key={d.name}>{d.name}</li>)}</ul></> : null}
      <h2 className="sec">RISQUES</h2><p className="k mt-2 text-[13px]">{p.risks}</p>
      <p className="k mt-4">* Prévisionnel, non garanti. La souscription en ligne sera disponible à la phase 5.</p>
    </>
  );
}
