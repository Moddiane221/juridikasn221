# 123JURISTE

Plateforme LegalTech pour le Sénégal. Next.js 14 (App Router) + Tailwind + Supabase (PostgreSQL, Auth, Storage privé).
Slogan : « Votre problème juridique, notre expertise. »

## Ce qui est inclus

- 22 pages : accueil, services (7 catégories, 80+ prestations), tarifs, comment ça marche, professionnels, à propos, contact, FAQ, pages légales, inscription, connexion, mot de passe oublié.
- Espace client : dossiers, nouveau dossier (assistant en 7 étapes), documents, paiements, factures, messages, profil.
- Paiement : Wave, Orange Money, carte via un prestataire agréé (adaptateur à brancher), webhook signé, reçu, blocage du dossier tant que le paiement n'est pas confirmé.
- Espace juriste et avocat : candidature, validation par l'administrateur, dossiers affectés, messages, documents finaux, statuts.
- Administration : statistiques, affectation manuelle ou automatique, validation des professionnels, tarifs modifiables, remboursements, réclamations, export CSV.
- 123JURISTE ASSISTANT : orientation par mots-clés (catégorie, questions, documents, tarif). Il ne se présente jamais comme avocat.
- WhatsApp flottant (+221 77 407 55 93) et bouton « Besoin d'aide ? ».
- Sécurité : Row Level Security sur toutes les tables, stockage privé, journal d'audit, rôles attribués uniquement par l'administrateur, montants calculés côté serveur.

## Ce qui reste à faire avant la mise en production

1. **UnitechPay** : adaptateur déjà écrit (voir la section « Paramétrer UnitechPay »). Il reste à créer le compte, récupérer la clé API et enregistrer l'URL du webhook.
2. **Emails et WhatsApp** : les notifications in-app sont créées pour le paiement. Brancher un service d'email transactionnel et l'API WhatsApp officielle (ou un prestataire autorisé) pour les autres événements.
3. **Textes légaux** : compléter les mentions légales, les CGU et la politique de confidentialité, et les faire valider par un avocat inscrit au Sénégal. Vérifier les obligations auprès de la CDP.
4. **Tests avec données fictives** (voir plus bas), puis un premier paiement réel de faible montant.
5. Vérification des habilitations : l'administrateur doit contrôler l'inscription au Barreau ou l'habilitation avant d'approuver un professionnel.

## Paramétrer UnitechPay

1. Créez un compte sur unitechpay.com, créez une application et notez ses clés : `sk_test_...` (test) et la clé de production.
2. Dans Vercel (ou `.env.local`), définissez :
   - `PAYMENT_PROVIDER=unitechpay`
   - `PAYMENT_API_KEY=<clé>` (sert aussi à signer le webhook)
3. Dans le tableau de bord UnitechPay, enregistrez l'URL de notification : `https://votre-domaine/api/payments/webhook`.
4. **Test** : avec une clé `sk_test_`, UnitechPay affiche un écran de succès/échec simulé et aucun argent ne bouge. Vérifiez que le dossier passe de « En attente de paiement » à « En attente d'affectation » et qu'un reçu apparaît dans « Mes factures ».
5. **Production** : remplacez par la clé de production et faites un premier paiement réel de faible montant.

Fonctionnement : le client saisit son numéro Wave ou Orange Money, 123JURISTE appelle `create_wave_payment` ou `create_orange_maxit` avec le montant lu en base (jamais celui du navigateur), puis redirige vers `payment_url`. À la réception du webhook (`payment_completed`), la signature est vérifiée, le statut est revérifié auprès de l'API UnitechPay (`action=transaction`), le montant est comparé, puis le dossier est ouvert. Le paiement par carte n'est pas proposé : UnitechPay ne le documente pas.

## 1. Mettre le code sur GitHub

```bash
git init
git add .
git commit -m "123JURISTE v1"
git branch -M main
git remote add origin https://github.com/<votre-compte>/123juriste.git
git push -u origin main
```

Ou sur github.com : « New repository » puis « uploading an existing file » et glissez le contenu du zip (pas le dossier `node_modules`).
Le workflow `.github/workflows/ci.yml` vérifie le typage et le build à chaque push.

## 2. Créer le projet Supabase

1. Créez un projet sur supabase.com.
2. Dans **SQL Editor**, exécutez dans l'ordre `supabase/migrations/001_schema.sql` puis `supabase/migrations/002_seed.sql`.
3. **Authentication > URL Configuration** : Site URL = l'adresse de votre site, ajoutez-la aussi aux Redirect URLs.
4. **Authentication > Providers > Email** : gardez « Confirm email » activé (vérification de l'adresse).
5. Copiez l'URL, la clé `anon` et la clé `service_role` (Project settings > API).

## 3. Déployer depuis GitHub (Vercel, recommandé)

1. Sur vercel.com : « Add New Project », importez le dépôt GitHub.
2. Ajoutez les variables de `.env.example` (Settings > Environment Variables). `SUPABASE_SERVICE_ROLE_KEY` ne doit jamais être préfixée par `NEXT_PUBLIC_`.
3. Déployez. Chaque push sur `main` redéploie automatiquement.
4. Domaine : Settings > Domains. Mettez à jour `NEXT_PUBLIC_SITE_URL` et l'URL du webhook chez le prestataire : `https://votre-domaine/api/payments/webhook` (signature HMAC-SHA256 dans l'en-tête `x-signature`).

## 4. Créer le premier administrateur

Créez un compte via le site, puis dans le SQL Editor de Supabase :

```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'vous@exemple.com');
```

Les juristes et avocats s'inscrivent comme clients, remplissent `/professionnels/candidature`, puis l'administrateur les approuve dans `/admin` (le rôle est alors attribué).

## 5. Test avec données fictives

En local uniquement :

```bash
cp .env.example .env.local   # remplissez Supabase, puis PAYMENT_SANDBOX_FAKE=true
npm install
npm run dev
```

Avec `PAYMENT_SANDBOX_FAKE=true`, un paiement fictif est confirmé en local. Cette option est ignorée quand `NODE_ENV=production` : aucune transaction n'est jamais simulée en production.

## Modifier les tarifs

- En production : `/admin`, section « Tarifs ».
- Valeurs de départ : `src/lib/catalog.ts`, puis `npm run seed:sql` régénère `002_seed.sql`.

## Architecture

```
src/app/            pages et routes API (App Router)
src/components/     Header, Footer, WhatsApp, assistant, assistant de dossier, paiement
src/lib/catalog.ts  catégories, prestations, tarifs, statuts (source unique)
src/lib/payments.ts adaptateur du prestataire de paiement + vérification de signature
src/lib/supabase/   clients navigateur, serveur et service
supabase/migrations schéma, RLS, fonctions métier, seed
```

Internationalisation : les textes sont en français. Pour ajouter le wolof ou l'anglais, extraire les chaînes vers des dictionnaires et utiliser le routage `[locale]` de Next.js ; la structure actuelle n'impose aucune dépendance au français dans les données (catalogue centralisé).
