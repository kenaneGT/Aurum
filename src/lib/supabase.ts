import { createClient } from "@supabase/supabase-js";

// L'URL et la clé "publishable" sont publiques par conception (protégées par les règles RLS).
// Valeurs par défaut : l'appli fonctionne même si les variables de build manquent chez l'hébergeur.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || "https://nyobeyiyisimzspwqxyn.supabase.co";
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) || "sb_publishable_UloPlYXQrMYEep7EaZvFsA_6plL9RbP";

export const supabase = createClient(url, key);
