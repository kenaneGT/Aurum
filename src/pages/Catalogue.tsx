import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { STATUS } from "../lib/format";

export type Prod = { id: string; duration_days: number; forecast_rate_pct: number; min_amount: number; max_amount: number; risk_level: string; remuneration_type: string; distribution_terms: string; exit_conditions: string };
type Row = { id: string; name: string; slug: string; sector: string; city: string; status: string; investment_products: Prod[] };

export default function Catalogue() {
  const { data, error, loading } = useAsync(async () => {
    const { data, error } = await supabase.from("projects")
      .select("id,name,slug,sector,city,status,investment_products(id,duration_days,forecast_rate_pct)").order("created_at", { ascending: false });
    if (error) throw error;
    return data as unknown as Row[];
  }, []);
  return (
    <>
      <h1 className="text-[26px] font-semibold">Projets</h1>
      <p className="k mt-1">Rendements prévisionnels, non garantis, selon les résultats de la période.</p>
      {loading && <p className="k mt-4">Chargement…</p>}
      {error && <p role="alert" className="mt-4 text-sm text-[#ff8a80]">{error}</p>}
      {data?.length === 0 && <p className="k mt-4">Aucun projet disponible pour le moment.</p>}
      {data?.map((p) => {
        const pr = p.investment_products[0];
        return (
          <div key={p.id} className="card">
            <div className="flex items-baseline justify-between gap-3"><b className="text-[17px]">{p.name}</b><span className="k whitespace-nowrap"><span className="mr-1.5 inline-block h-[7px] w-[7px] rounded-full bg-em" />{STATUS[p.status]}</span></div>
            <div className="k mt-1 text-[13px]">{p.sector} · {p.city}</div>
            {pr && <div className="mt-3.5 grid grid-cols-2 gap-3 border-t border-bd pt-3.5">
              <div><div className="k">Durée</div><div className="mt-0.5 font-medium">{pr.duration_days} jours</div></div>
              <div><div className="k">Rendement prévisionnel *</div><div className="mt-0.5 font-medium text-au">{pr.forecast_rate_pct} %</div></div>
            </div>}
            <Link to={`/projets/${p.slug}`} className="row mt-3.5 font-medium"><span>Voir le projet</span><span className="text-au">→</span></Link>
          </div>
        );
      })}
      <p className="k mt-4">* Prévisionnel, non garanti.</p>
    </>
  );
}
