import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { STATUS } from "../lib/format";

export default function Profile() {
  const { profile, session } = useAuth();
  return (
    <>
      <h1 className="text-[26px] font-semibold">Profil</h1>
      <div className="card grid grid-cols-2 gap-3">
        <div><div className="k">Nom</div><div className="mt-0.5 font-medium">{profile?.full_name}</div></div>
        <div><div className="k">Téléphone</div><div className="mt-0.5 font-medium">{profile?.phone}</div></div>
        <div className="col-span-2"><div className="k">E-mail</div><div className="mt-0.5 font-medium">{session?.user.email}</div></div>
        <div><div className="k">Identité</div><div className="mt-0.5 font-medium">{profile ? STATUS[profile.kyc_status] : ""}</div></div>
      </div>
      <button className="btn" onClick={() => supabase.auth.signOut()}>Se déconnecter</button>
    </>
  );
}
