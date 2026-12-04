import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { date, fcfa, STATUS } from "../lib/format";

export default function Portfolio() {
  const { data, error, loading } = useAsync(async () => {
    const [s, d] = await Promise.all([
      supabase.from("subscriptions").select("id,amount,status,activated_at,ends_at,projects(name),investment_products(duration_days,forecast_rate_pct)").order("created_at", { ascending: false }),
      supabase.from("distributions").select("id,amount,status,created_at,projects(name)").order("created_at", { ascending: false })
    ]);
    if (s.error) throw s.error; if (d.error) throw d.error;
    return { subs: s.data as any[], dists: d.data as any[] };
  }, []);
  const active = data?.subs.filter((x) => x.status === "active") ?? [];
  const capital = active.reduce((a, x) => a + x.amount, 0);
  const expected = active.reduce((a, x) => a + (x.amount * (x.investment_products?.forecast_rate_pct ?? 0)) / 100, 0);
  const paid = (data?.dists ?? []).filter((x) => x.status === "validated" || x.status === "paid").reduce((a, x) => a + x.amount, 0);
  return (
    <>
      <h1 className="text-[26px] font-semibold">Portefeuille</h1>
      {loading && <p className="k mt-4">Chargement…</p>}
      {error && <p role="alert" className="mt-4 text-sm text-[#ff8a80]">{error}</p>}
      {data && <>
        <div className="mt-4 ambient grid grid-cols-2 gap-3 p-4">
          <div><div className="k">Capital engagé</div><div className="mt-0.5 font-medium">{fcfa(capital)}</div></div>
          <div><div className="k">Distribué (acquis)</div><div className="mt-0.5 font-medium text-au">{fcfa(paid)}</div></div>
          <div><div className="k">Prévisionnel (non garanti)</div><div className="mt-0.5 font-medium">{fcfa(expected)}</div></div>
          <div><div className="k">Participations actives</div><div className="mt-0.5 font-medium">{active.length}</div></div>
        </div>
        <h2 className="sec">PARTICIPATIONS</h2>
        {data.subs.length === 0 && <p className="k mt-2">Aucune participation pour l’instant. <Link to="/projets" className="text-au">Voir les projets</Link></p>}
        {data.subs.map((x) => (
          <div key={x.id} className="row"><div><div>{x.projects?.name}</div><div className="k">{STATUS[x.status]} · {x.investment_products?.duration_days} jours · fin le {date(x.ends_at)}</div></div><b>{x.amount.toLocaleString("fr-FR")}</b></div>
        ))}
        <h2 className="sec">DISTRIBUTIONS</h2>
        {data.dists.length === 0 && <p className="k mt-2">Aucune distribution pour l’instant.</p>}
        {data.dists.map((x) => (
          <div key={x.id} className="row"><div><div>{x.projects?.name}</div><div className="k">{STATUS[x.status]} · {date(x.created_at)}</div></div><b className="text-au">+{x.amount.toLocaleString("fr-FR")}</b></div>
        ))}
      </>}
    </>
  );
}
