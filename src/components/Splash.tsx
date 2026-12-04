import { useEffect, useState } from "react";

export default function Splash({ ready }: { ready: boolean }) {
  const [minDone, setMinDone] = useState(false);
  useEffect(() => { const t = setTimeout(() => setMinDone(true), 1600); return () => clearTimeout(t); }, []);
  const hide = ready && minDone;
  return (
    <div role="status" aria-label="Chargement d’AURUM" aria-hidden={hide}
      className={`splash fixed inset-0 z-50 flex items-center justify-center bg-bg transition-opacity duration-700 ${hide ? "pointer-events-none opacity-0" : "opacity-100"}`}>
      <img src="/logo.png" alt="AURUM" width={720} height={608} className="splash-logo w-[78%] max-w-[360px]" />
    </div>
  );
}
