import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "../lib/supabase";

function Field(p: { id: string; label: string; type?: string; value: string; set: (v: string) => void; auto?: string; mode?: "numeric" | "email" }) {
  return (
    <>
      <label className="lbl" htmlFor={p.id}>{p.label}</label>
      <input id={p.id} className="inp" type={p.type ?? "text"} value={p.value} autoComplete={p.auto} inputMode={p.mode}
        onChange={(e) => p.set(e.target.value)} />
    </>
  );
}
function PasswordField(p: { id: string; label: string; value: string; set: (v: string) => void; auto: string }) {
  const [show, setShow] = useState(false);
  return (
    <>
      <label className="lbl" htmlFor={p.id}>{p.label}</label>
      <div className="relative">
        <input id={p.id} className="inp pr-12" type={show ? "text" : "password"} value={p.value} autoComplete={p.auto} onChange={(e) => p.set(e.target.value)} />
        <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} aria-pressed={show}
          className="absolute right-0 top-[6px] flex h-12 w-12 items-center justify-center text-mu">
          {show ? <EyeOff size={20} strokeWidth={1.5} /> : <Eye size={20} strokeWidth={1.5} />}
        </button>
      </div>
    </>
  );
}
const Err = ({ m }: { m: string }) => <p role="alert" className="mt-2 min-h-[18px] text-[13px] text-[#ff8a80]">{m}</p>;
const emailOk = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!emailOk(email) || !pw) return setErr("Entrez votre e-mail et votre mot de passe.");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) return setErr("Identifiants incorrects.");
    nav("/");
  }
  return (
    <form onSubmit={submit} noValidate>
      <h1 className="text-[26px] font-semibold">Connexion</h1>
      <Field id="em" label="E-mail" type="email" value={email} set={setEmail} auto="email" mode="email" />
      <PasswordField id="pw" label="Mot de passe" value={pw} set={setPw} auto="current-password" />
      <Err m={err} />
      <button className="btn btn-p" disabled={busy}>Se connecter</button>
      <Link to="/mot-de-passe-oublie" className="btn">Mot de passe oublié</Link>
      <Link to="/inscription" className="btn">Créer un compte</Link>
    </form>
  );
}

export function Signup() {
  const [params] = useSearchParams();
  const [f, setF] = useState({ name: "", email: "", phone: "", pw: "", pw2: "", ref: params.get("ref") ?? "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const nav = useNavigate();
  const up = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }));
  async function submit(e: FormEvent) {
    e.preventDefault();
    const phone = f.phone.replace(/\D/g, "");
    if (f.name.trim().length < 2) return setErr("Entrez votre nom complet.");
    if (!emailOk(f.email)) return setErr("E-mail invalide.");
    if (!/^6\d{8}$/.test(phone)) return setErr("Numéro invalide : 9 chiffres commençant par 6.");
    if (f.pw.length < 8) return setErr("Mot de passe : 8 caractères minimum.");
    if (f.pw !== f.pw2) return setErr("Les deux mots de passe ne correspondent pas.");
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: f.email.trim(), password: f.pw,
      options: { emailRedirectTo: window.location.origin, data: { full_name: f.name.trim(), phone: "+237" + phone, referral_code: f.ref.trim() } }
    });
    setBusy(false);
    if (error) return setErr("Création impossible : e-mail ou numéro déjà utilisé, ou données invalides.");
    if (data.session) nav("/"); else setDone(true);
  }
  if (done) return (<><h1 className="text-[26px] font-semibold">Vérifiez votre e-mail</h1><p className="k mt-3 text-sm">Un lien de confirmation a été envoyé à {f.email}. Ouvrez-le pour activer votre compte, puis connectez-vous.</p><Link to="/connexion" className="btn btn-p">Aller à la connexion</Link></>);
  return (
    <form onSubmit={submit} noValidate>
      <h1 className="text-[26px] font-semibold">Créer un compte</h1>
      <Field id="nm" label="Nom complet" value={f.name} set={up("name")} auto="name" />
      <Field id="em" label="E-mail" type="email" value={f.email} set={up("email")} auto="email" mode="email" />
      <Field id="ph" label="Téléphone Mobile Money (+237)" type="tel" value={f.phone} set={up("phone")} auto="tel" mode="numeric" />
      <PasswordField id="pw" label="Mot de passe (8 caractères minimum)" value={f.pw} set={up("pw")} auto="new-password" />
      <PasswordField id="pw2" label="Confirmer le mot de passe" value={f.pw2} set={up("pw2")} auto="new-password" />
      <Field id="rf" label="Code de parrainage (facultatif)" value={f.ref} set={up("ref")} />
      <Err m={err} />
      <button className="btn btn-p" disabled={busy}>Créer mon compte</button>
      <Link to="/connexion" className="btn">J’ai déjà un compte</Link>
    </form>
  );
}

export function Forgot() {
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!emailOk(email)) return setErr("E-mail invalide.");
    await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + "/nouveau-mot-de-passe" });
    setErr(""); setMsg("Si un compte existe pour cet e-mail, un lien de réinitialisation vient d’être envoyé.");
  }
  return (
    <form onSubmit={submit} noValidate>
      <h1 className="text-[26px] font-semibold">Mot de passe oublié</h1>
      <Field id="em" label="E-mail" type="email" value={email} set={setEmail} auto="email" mode="email" />
      <Err m={err} />{msg && <p className="mt-2 text-sm">{msg}</p>}
      <button className="btn btn-p">Envoyer le lien</button>
    </form>
  );
}

export function UpdatePassword() {
  const nav = useNavigate();
  const [pw, setPw] = useState(""); const [pw2, setPw2] = useState(""); const [err, setErr] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (pw.length < 8) return setErr("Mot de passe : 8 caractères minimum.");
    if (pw !== pw2) return setErr("Les deux mots de passe ne correspondent pas.");
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) return setErr("Lien expiré ou invalide. Refaites la demande.");
    nav("/");
  }
  return (
    <form onSubmit={submit} noValidate>
      <h1 className="text-[26px] font-semibold">Nouveau mot de passe</h1>
      <PasswordField id="pw" label="Nouveau mot de passe" value={pw} set={setPw} auto="new-password" />
      <PasswordField id="pw2" label="Confirmer le mot de passe" value={pw2} set={setPw2} auto="new-password" />
      <Err m={err} /><button className="btn btn-p">Enregistrer</button>
    </form>
  );
}
