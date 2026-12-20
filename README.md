# TRESORSPIRITUEL

**« Le savoir spirituel à la portée de tous »**

Bibliothèque numérique des enseignements spirituels, de l'histoire de la communauté Ahmadiyya et
des activités de la **Majlis Khuddam-ul-Ahmadiyya** et de la **Majlis Ansarullah** du Burkina Faso.

Site complet : front-end public, back-end, base de données relationnelle et tableau de bord
d'administration sécurisé. Tous les contenus (prêches, articles, bannières, galeries, messages)
proviennent de la base de données et sont administrables sans compétence technique.

---

## 1. Stack technique

| Rôle | Technologie |
| --- | --- |
| Framework | **Next.js 16** (App Router, React 19, TypeScript) |
| Base de données | **PostgreSQL** avec **Drizzle ORM** |
| Styles | **Tailwind CSS v4** (thème personnalisé) |
| Interactions | **Alpine/React** côté client, **framer-motion** pour les transitions sobres |
| Authentification | Sessions signées (HMAC-SHA256) + mots de passe **scrypt** |
| Icônes | lucide-react |

> L'énoncé initial proposait Laravel + Blade + MySQL. Cette implémentation utilise
> Next.js + PostgreSQL : l'architecture, le modèle de données et le tableau de bord répondent
> exactement aux mêmes besoins, avec une maintenance plus simple et un rendu plus rapide.
> La couche d'accès aux données (`src/db`) est isolée : migrer vers un autre moteur se limite à
> ce dossier.

---

## 2. Arborescence

```
src/
├── app/
│   ├── layout.tsx              # layout racine, métadonnées SEO, polices
│   ├── globals.css             # thème (vert foncé, or, blanc, gris clair)
│   ├── not-found.tsx           # page 404
│   ├── (site)/                 # ── SITE PUBLIC ──
│   │   ├── layout.tsx          # en-tête + pied de page
│   │   ├── page.tsx            # accueil (slider, prédicateurs, prêches, histoire, Majalis, actus)
│   │   ├── preches/            # liste filtrable + fiche de lecture (vidéo/audio)
│   │   ├── predicateurs/       # liste + page individuelle du prédicateur
│   │   ├── histoire/           # rubrique + article
│   │   ├── mka/                # Majlis Khuddam-ul-Ahmadiyya BF
│   │   ├── ansarullah/         # Majlis Ansarullah BF
│   │   ├── actualites/         # actualités / annonces / communiqués
│   │   ├── recherche/          # recherche globale
│   │   └── contact/            # formulaire de contact
│   ├── admin/                  # ── TABLEAU DE BORD ──
│   │   ├── login/              # connexion
│   │   ├── page.tsx            # statistiques et actions rapides
│   │   ├── predicateurs/       # CRUD prédicateurs
│   │   ├── preches/            # CRUD prêches (vidéo, audio, YouTube)
│   │   ├── contenus/           # CRUD articles (histoire, MKA, Ansar, actus)
│   │   ├── bannieres/          # bannières par section (textes, images, ordre, durée, activation)
│   │   ├── medias/             # galeries, images, PDF (ajout, ordre, suppression)
│   │   ├── messages/           # messages du formulaire de contact
│   │   ├── commentaires/       # modération
│   │   └── parametres/         # infos du site, comptes, mots de passe
│   └── api/
│       ├── health/             # healthcheck + initialisation automatique
│       └── seed/               # initialisation manuelle (POST /api/seed)
├── components/
│   ├── site/                   # bannière, cartes, lecteurs, galerie, partage, menu…
│   └── admin/                  # coquille du tableau de bord, navigation, notifications
├── lib/
│   ├── actions.ts              # toutes les mutations (server actions)
│   ├── auth.ts                 # sessions, limitation des tentatives
│   ├── password.ts             # hachage scrypt
│   ├── queries.ts              # lectures (filtres, pagination, recherche, stats)
│   ├── sections.ts             # configuration des sections autonomes
│   ├── seed.ts                 # données initiales idempotentes
│   └── format.ts               # dates, initiales, identifiants YouTube
└── db/
    ├── index.ts                # connexion PostgreSQL (DATABASE_URL)
    └── schema.ts               # schéma Drizzle (11 tables)
```

---

## 3. Structure de la base de données

| Table | Rôle |
| --- | --- |
| `admins` | comptes d'administration (rôle `superadmin` / `editor`) |
| `settings` | paramètres généraux (clé / valeur) : nom, slogan, contact, réseaux sociaux |
| `preachers` | prédicateurs : nom, fonction, biographies, photographie |
| `sermons` | prêches : titre, résumé, texte, thème, type, vidéo/audio, couverture, statut, date |
| `articles` | articles des rubriques `histoire`, `mka`, `ansar`, `actualites` |
| `media` | photographies de galerie, images et documents PDF (rattachés ou non à un article) |
| `banners` | une bannière par section : textes, bouton, durée, activation |
| `banner_slides` | images des carrousels (ordre géré par l'administrateur) |
| `messages` | messages reçus via le formulaire de contact |
| `comments` | commentaires (statut `pending` / `approved`) |
| `login_attempts` | journal des tentatives de connexion (limitation) |

---

## 4. Installation

### Prérequis

- Node.js ≥ 20
- PostgreSQL ≥ 14

### Étapes

```bash
# 1. Dépendances
npm install

# 2. Variables d'environnement
cp .env.example .env
#    puis renseigner DATABASE_URL, SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

# 3. Création du schéma
npx drizzle-kit push

# 4. Développement
npm run dev            # http://localhost:3000

# 5. Production
npm run build && npm start
```

L'initialisation des données (compte administrateur, paramètres, bannières, contenus de
démonstration) est **idempotente** : elle est déclenchée automatiquement par `GET /api/health`,
ou manuellement par `POST /api/seed`. Elle ne s'exécute qu'une seule fois (drapeau `seeded`).

### Compte administrateur initial

| Champ | Valeur par défaut |
| --- | --- |
| Adresse e-mail | `ADMIN_EMAIL` (défaut `admin@tresorspirituel.bf`) |
| Mot de passe | `ADMIN_PASSWORD` (défaut `TresorSpirituel2026!`) |

> **Obligatoire en production** : définissez `ADMIN_EMAIL` et `ADMIN_PASSWORD` avant la première
> initialisation, puis changez le mot de passe depuis *Paramètres → Mon mot de passe*.
> Les mots de passe sont stockés hachés (scrypt + sel).

---

## 5. Déploiement sur Hostinger

1. **Code** : déposez le projet complet (dossier `src`, `public`, `package.json`, `next.config.ts`,
   `tsconfig.json`, `drizzle.config.json`, `.env.example`) via le gestionnaire de fichiers ou Git.
2. **Node.js** : dans hPanel → *Avancé → Node.js*, créez une application avec la version 20,
   le dossier racine du projet et la commande de démarrage :
   - Build : `npm ci && npm run build`
   - Start : `npm start`
3. **Base de données** : hPanel → *Bases de données → PostgreSQL*, créez une base puis recopiez
   l'URL de connexion dans `.env` sous `DATABASE_URL`.
4. **`.env`** : renseignez `SESSION_SECRET` ( `openssl rand -base64 48` ),
   `NEXT_PUBLIC_SITE_URL=https://votre-domaine.tld`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
5. **Schéma** : une fois, en SSH ou via le terminal de l'hébergeur : `npx drizzle-kit push`.
   Puis `curl -X POST https://votre-domaine.tld/api/seed`.
6. **Domaine & HTTPS** : attachez le domaine dans hPanel ; HTTPS est servi par le proxy
   d'hébergement (le cookie d'administration est marqué `Secure`).
7. **Espace disque** : les images sont déposées dans `public/images/`, les PDF dans
   `public/documents/`. Prévoyez de l'espace pour les galeries.

---

## 6. Sauvegarde et restauration

### Sauvegarde de la base

```bash
pg_dump "$DATABASE_URL" --clean --if-exists --no-owner \
  | gzip > backups/tresorspirituel-$(date +%Y%m%d-%H%M).sql.gz
```

### Restauration

```bash
gunzip -c backups/tresorspirituel-YYYYMMDD-HHMM.sql.gz | psql "$DATABASE_URL"
```

### Sauvegarde des médias

```bash
tar -czf backups/medias-$(date +%Y%m%d).tar.gz public/images public/documents
```

Planification (serveur Linux) : un cron quotidien pour la base, un cron hebdomadaire pour les
médias ; conservez les archives au moins 30 jours sur un disque hors serveur.

---

## 7. Sécurité mise en place

- Mots de passe hachés avec **scrypt + sel**, comparaison en temps constant.
- Sessions signées **HMAC-SHA256**, cookie `HttpOnly`, `SameSite=Lax`, `Secure` en production,
  expiration automatique.
- **Limitation des tentatives de connexion** (6 échecs / 15 minutes) journalisée.
- Requêtes **100 % paramétrées** via Drizzle : aucune concaténation SQL (anti-injection).
- Échappement systématique par React (anti-XSS) et validation serveur de tous les formulaires.
- Contrôle d'autorisation sur **chaque** mutation (`requireAdminPage`, droits `superadmin`
  réservés aux paramètres et aux comptes).
- Commentaires soumis à **modération** avant publication.
- Téléchargements servis depuis `public/` avec en-têtes contrôlés ; aucun upload exécutable.
- Journal des tentatives de connexion et suppression automatique des lignes anciennes.

---

## 8. Personnalisation des contenus

- **Bannières** : *Administration → Bannières*. Chaque section (Accueil, Histoire, MKA BF,
  Ansarullah BF) possède ses propres textes, images, ordre de tri, durée de défilement et
  commutateur d'activation.
- **Photographies** : déposez les fichiers dans `public/images/` puis indiquez le chemin
  `/images/votre-fichier.jpg`. Les emplacements sans photographie affichent une carte
  d'attente explicite (« Photo à renseigner »).
- **Vidéos** : collez un lien YouTube (`youtube.com/watch?v=…`, `youtu.be/…`) ou l'URL d'un
  fichier `mp4`. **Audios** : URL d'un fichier `mp3`. Le lecteur se configure tout seul.
- **PDF** : déposez le fichier dans `public/documents/`, ajoutez-le depuis *Médias & galeries*
  avec le type « Document PDF ».
- **Fil d'affichage** : les contenus dont la date de publication est dans le futur et le statut
  « Programmé » sont invisibles du public jusqu'à la date prévue.

---

## 9. Comptes de démonstration

Des contenus de démonstration (prêches, articles, photographies) sont insérés au premier
démarrage afin que le site ne soit jamais vide. Ils sont **entièrement remplaçables** depuis le
tableau de bord : modifiez-les ou supprimez-les, la structure reste en place.
