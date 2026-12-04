import { useState } from "react";
import { supabase } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { useAuth } from "../lib/auth";
import { fcfa } from "../lib/format";

export default function Referral() {
  const { profile } = useAuth();
  const [copied, setCopied] = useState(false);
  const { data } = useAsync(async () => {
    const [r, c] = await Promise.all([
      supabase.from("referral_relationships").select("id", { count: "exact", head: true }),
      supabase.from("referral_commissions").select("amount,status")
    ]);
    const com = (c.data ?? []) as { amount: number; status: string }[];
    const sum = (f: (s: string) => boolean) => com.filter((x) => f(x.status)).reduce((a, x) => a + x.amount, 0);
    return { total: r.count ?? 0, validated: com.length, earned: sum((s) => s !== "pending"), paid: sum((s) => s === "paid") };
  }, []);
  const link = `${window.location.origin}/inscription?ref=${profile?.referral_code ?? ""}`;
  async function copy() { try { await navigator.clipboard.writeText(link); setCopied(true); } catch { setCopied(false); } }
  return (
    <>
      <h1 className="text-[26px] font-semibold">Parrainage</h1>
      <p className="k mt-1">Une commission fixe par filleul validé, financée par le budget commercial. Aucune commission sur les dépôts ni en cascade.</p>
      <div className="card"><div className="k">Votre code</div><div className="mt-1 font-mono text-[22px] text-au">{profile?.referral_code ?? "…"}</div>
        <button className="btn" onClick={copy}>{copied ? "Lien copié" : "Copier mon lien"}</button></div>
      <div className="mt-5 ambient grid grid-cols-2 gap-3 p-4">
        <div><div className="k">Recommandations</div><div className="mt-0.5 font-medium">{data?.total ?? 0}</div></div>
        <div><div className="k">Commissions validées</div><div className="mt-0.5 font-medium">{data?.validated ?? 0}</div></div>
        <div><div className="k">Commissions acquises</div><div className="mt-0.5 font-medium">{fcfa(data?.earned)}</div></div>
        <div><div className="k">Commissions versées</div><div className="mt-0.5 font-medium">{fcfa(data?.paid)}</div></div>
      </div>
    </>
  );
}
