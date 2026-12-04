# AURUM — plateforme d'investissement participatif

React + TypeScript + Vite + Tailwind 4, PWA, Supabase (projet `aurum`).

## Lancer en local
    npm install
    cp .env.example .env
    npm run dev

## Déployer sur Cloudflare (Workers, via GitHub)
1. Cloudflare > Workers & Pages > Create > Connect to Git > choisir ce dépôt.
2. Build command : `npm run build` — Deploy command : `npx wrangler deploy` (le dossier `dist` est lu depuis `wrangler.jsonc`, le mode SPA gère les routes).
3. Variables d'environnement (optionnelles, des valeurs par défaut existent dans le code) : `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY` (voir `.env.example`).
4. `dist/` n'est pas versionné : il est généré à chaque déploiement.

## Réglages Supabase à faire (Authentication > URL Configuration)
- Site URL : l'adresse Cloudflare Pages de l'application.
- Redirect URLs : la même adresse (et `/nouveau-mot-de-passe`).
- Décider si la confirmation par e-mail reste obligatoire (recommandé : oui).

## État
Phase 3 : inscription, connexion, récupération de compte, catalogue, portefeuille et parrainage en lecture.
Phase 5 (à venir) : souscription, paiements, distributions. Aucun solde n'est modifiable depuis le frontend.
