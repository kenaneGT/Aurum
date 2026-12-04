import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

export type Profile = { id: string; full_name: string | null; phone: string | null; role: string; kyc_status: string; referral_code: string };
type Ctx = { session: Session | null; profile: Profile | null; loading: boolean };
const C = createContext<Ctx>({ session: null, profile: null, loading: true });
export const useAuth = () => useContext(C);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setProfile(null); return; }
    supabase.from("profiles").select("id,full_name,phone,role,kyc_status,referral_code").eq("id", session.user.id).single()
      .then(({ data }) => setProfile(data as Profile | null));
  }, [session?.user.id]);
  return <C.Provider value={{ session, profile, loading }}>{children}</C.Provider>;
}
