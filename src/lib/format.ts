export const fcfa = (n: number | null | undefined) => (n ?? 0).toLocaleString("fr-FR") + " FCFA";
export const date = (s: string | null) => (s ? new Date(s).toLocaleDateString("fr-FR") : "—");
export const STATUS: Record<string, string> = {
  ouvert: "Ouvert", financement_cloture: "Financement clôturé", en_exploitation: "En exploitation", termine: "Terminé",
  pending: "En attente", active: "Active", completed: "Terminée", cancelled: "Annulée",
  validated: "Validée", paid: "Versée", blocked: "Bloquée", not_verified: "Non vérifiée", verified: "Vérifiée", rejected: "Rejetée"
};
export const RISK: Record<string, string> = { faible: "Faible", moyen: "Moyen", eleve: "Élevé" };
