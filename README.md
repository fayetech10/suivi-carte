# Suivi des cartes SEN-CSU – application React

Écrans du suivi des cartes, des réclamations et des enrôlements. Installable sur téléphone et
ordinateur ; les agents peuvent enrôler hors connexion.

## Démarrer

Node 22.12 ou plus récent, et le backend lancé (passerelle sur 8080, voir `../ARCHITECTURE.md`).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vérifie les types puis produit dist/
```

Les appels `/api` partent vers la passerelle. Autre adresse : variable `PASSERELLE_URL`.

Première connexion : le compte administrateur de la plateforme. Il crée ensuite les autres
comptes dans « Utilisateurs » (mot de passe provisoire `passer`, à changer à la connexion).

## Organisation

```
src/lib/          appels au serveur, session, types, file hors ligne, décharges PDF
src/composants/   briques d'interface communes, listes et fiches de cartes, photos
src/pages/        un fichier par écran
```

## Enrôlements hors connexion

Toute saisie est d'abord écrite sur l'appareil (IndexedDB), puis envoyée. Les identifiants du
dossier et des photos sont choisis par l'appareil : un envoi coupé se rejoue sans doublon. Un
refus du serveur (NIN déjà connu…) reste dans « Mes enrôlements » pour être corrigé.

## Mise en ligne sur Vercel

1. Importer le dépôt dans Vercel. Choisir `frontend-cartes` comme répertoire racine si le dépôt contient aussi le backend. Pour un dépôt dédié à ce dossier, garder la racine `.`.
2. Variable d'environnement `VITE_API_URL` = adresse **HTTPS** de la passerelle, sans `/api`
   (ex. `https://api.exemple.sn`). Elle est inscrite à la construction : la changer demande un
   nouveau déploiement.
   La passerelle du VPS vérifiée est `https://sencsu-api.duckdns.org`.
3. Côté backend, ajouter l'origine HTTPS exacte du frontend à `CORS_ALLOWED_ORIGINS`, sur la passerelle **et**
   sur les services concernés, sans retirer les adresses existantes. Appliquer la configuration au serveur.
   Ajouter aussi chaque origine de prévisualisation qui doit accéder à cette API.
4. Vérifier la connexion, le changement du mot de passe initial, la consultation des cartes et la synchronisation sur une prévisualisation.
   `vercel.json` définit `npm ci`, `npm run build` et la sortie `dist`.

Le service `cartes` doit être déployé sur le VPS avec les routes correspondantes avant
la mise en service du frontend. Lors de la vérification, il n'était pas présent parmi les
conteneurs actifs. L'origine Vercel du frontend doit aussi être autorisée par la passerelle.

Ne pas placer de secret dans une variable `VITE_` : sa valeur est intégrée au JavaScript public.
Les enrôlements en attente contiennent des données personnelles et des photos dans IndexedDB.
Définir les règles d'usage et de conservation sur les appareils avant d'activer le service en production.

## Mise en ligne avec Docker

`Dockerfile` et `nginx.conf` servent `dist/` et relaient `/api` vers la passerelle
(`PASSERELLE`, par défaut `http://api-gateway:8080`). HTTPS est obligatoire : sans lui, ni
l'installation ni le mode hors connexion ne fonctionnent.
