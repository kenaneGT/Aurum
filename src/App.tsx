import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Splash from "./components/Splash";
import { useAuth } from "./lib/auth";
import Home from "./pages/Home";
import Catalogue from "./pages/Catalogue";
import ProjectDetail from "./pages/ProjectDetail";
import { Login, Signup, Forgot, UpdatePassword } from "./pages/Auth";
import Portfolio from "./pages/Portfolio";
import Referral from "./pages/Referral";
import Profile from "./pages/Profile";

function RequireAuth() {
  const { session, loading } = useAuth();
  if (loading) return <p className="k">Chargement…</p>;
  return session ? <Outlet /> : <Navigate to="/connexion" replace />;
}

export default function App() {
  const { loading } = useAuth();
  return (
    <>
    <Splash ready={!loading} />
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/projets" element={<Catalogue />} />
        <Route path="/projets/:slug" element={<ProjectDetail />} />
        <Route path="/connexion" element={<Login />} />
        <Route path="/inscription" element={<Signup />} />
        <Route path="/mot-de-passe-oublie" element={<Forgot />} />
        <Route path="/nouveau-mot-de-passe" element={<UpdatePassword />} />
        <Route element={<RequireAuth />}>
          <Route path="/portefeuille" element={<Portfolio />} />
          <Route path="/parrainage" element={<Referral />} />
          <Route path="/profil" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
    </>
  );
}
