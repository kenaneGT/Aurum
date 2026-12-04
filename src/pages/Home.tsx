import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useAuth } from "../lib/auth";
import { fcfa } from "../lib/format";

const Step = ({ n, t, d }: { n: string; t: string; d: string }) => (
  <div className="row items-start"><span className="pt-0.5 font-mono text-[13px] text-au">{n}</span><div className="flex-1"><div className="font-medium">{t}</div><div className="k mt-0.5 text-[13px]">{d}</div></div></div>
);

function Dashboard({ name }: { name: string }) {
  const { data } = useAsync(async () => {
    const [s, d] = await Promise.all([
      supabase.from("subscriptions").select("amount,status,investment_products(forecast_rate_pct)"),
      supabase.from("distributions").select("amount,status")
    ]);
    if (s.error) throw s.error; if (d.error) throw d.error;
    const subs = (s.data as any[]).filter((x) => x.status === "active");
    return {
      capital: subs.reduce((a, x) => a + x.amount, 0),
      expected: subs.reduce((a, x) => a + (x.amount * (x.investment_products?.forecast_rate_pct ?? 0)) / 100, 0),
      paid: (d.data as any[]).filter((x) => x.status === "validated" || x.status === "paid").reduce((a, x) => a + x.amount, 0)
    };
  }, []);
  return (
    <>
      <div className="k">Bonjour, {name.split(" ")[0]}</div>
      <div className="k mt-4">Capital engagé</div>
      <div className="text-[34px] font-semibold">{(data?.capital ?? 0).toLocaleString("fr-FR")} <span className="text-base font-normal text-mu">FCFA</span></div>
      <div className="mt-5 ambient grid grid-cols-2 gap-3 p-4">
        <div><div className="k">Distribué (acquis)</div><div className="mt-0.5 font-medium text-au">{fcfa(data?.paid)}</div></div>
        <div><div className="k">Prévisionnel (non garanti)</div><div className="mt-0.5 font-medium">{fcfa(data?.expected)}</div></div>
      </div>
      <Link to="/projets" className="btn btn-p mt-5">Voir les projets</Link>
    </>
  );
}

export default function Home() {
  const { session, profile } = useAuth();
  if (session) return <Dashboard name={profile?.full_name ?? "vous"} />;
  return (
    <>
      <h1 className="mt-2 text-[32px] font-semibold leading-[1.15] tracking-tight">Investissez dans des activités économiques réelles.</h1>
      <p className="k mt-3.5 text-[15px] leading-relaxed">Choisissez un projet, une durée, un montant. À l’issue de la période, votre part des résultats vous est versée selon le contrat.</p>
      <Link to="/projets" className="btn btn-p mt-6">Voir les projets</Link>
      <Link to="/inscription" className="btn">Créer un compte</Link>
      <h2 className="sec">FONCTIONNEMENT</h2>
      <Step n="01" t="Vous choisissez un projet" d="Secteur, durée et rendement prévisionnel sont indiqués avant toute souscription." />
      <Step n="02" t="Vous payez par Mobile Money" d="La participation est activée uniquement après confirmation du paiement." />
      <Step n="03" t="Vous suivez vos résultats" d="Chaque période est clôturée par un rapport avant toute distribution." />
      <p className="k mt-2 border-t border-bd pt-3">Les rendements sont prévisionnels et non garantis.</p>
    </>
  );
}
