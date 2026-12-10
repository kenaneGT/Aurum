import { Link, NavLink, Outlet } from "react-router-dom";
import { Home, LayoutList, Wallet, UserPlus, User } from "lucide-react";
import { useAuth } from "../lib/auth";

const items = [
  ["/", "Accueil", Home], ["/projets", "Projets", LayoutList], ["/portefeuille", "Portefeuille", Wallet],
  ["/parrainage", "Parrainage", UserPlus], ["/profil", "Profil", User]
] as const;

const Mark = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9c7a34" /><stop offset=".45" stopColor="#F3DFA2" /><stop offset="1" stopColor="#C79B45" /></linearGradient></defs>
    <path d="M3 21L12 3l9 18M7.5 14h9" fill="none" stroke="url(#g)" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

export default function Layout() {
  const { session } = useAuth();
  return (
    <div className="mx-auto min-h-dvh max-w-[480px] pb-24">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-white/10 bg-bg/50 px-5 backdrop-blur-xl">
        <Link to="/" className="flex items-center gap-2.5"><Mark /><span className="gt font-semibold tracking-[.16em]">AURUM</span></Link>
        {!session && <Link to="/connexion" className="py-3 text-sm">Connexion</Link>}
      </header>
      <main className="px-5 pt-6"><Outlet /></main>
      {session && (
        <nav className="fixed inset-x-0 bottom-0 mx-auto flex max-w-[480px] border-t border-white/10 bg-bg/50 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]">
          {items.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === "/"}
              className={({ isActive }) => `flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 border-t-2 text-[11px] ${isActive ? "border-au text-tx" : "border-transparent text-mu"}`}>
              <Icon size={22} strokeWidth={1.5} />{label}
            </NavLink>
          ))}
        </nav>
      )}
    </div>
  );
}
