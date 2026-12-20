import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  admins,
  articles,
  bannerSlides,
  banners,
  media,
  preachers,
  sermons,
  settings,
} from "@/db/schema";
import { hashPassword } from "@/lib/password";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 190);
}

const ALL_SETTINGS: Record<string, string> = {
  site_name: "TRESORSPIRITUEL",
  site_tagline: "Le savoir spirituel à la portée de tous",
  contact_email: "contact@tresorspirituel.bf",
  contact_phone: "+226 25 00 00 00",
  contact_address: "Ouagadougou, Burkina Faso",
  facebook_url: "",
  youtube_url: "",
  instagram_url: "",
  whatsapp_url: "",
  footer_note:
    "Bibliothèque numérique des enseignements spirituels, de l'histoire de la communauté Ahmadiyya et des activités de la Majlis Khuddam-ul-Ahmadiyya et de la Majlis Ansarullah du Burkina Faso.",
  comments_enabled: "0",
};

const BANNERS: Array<{
  key: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  slides: Array<{ url: string; caption: string }>;
}> = [
  {
    key: "home",
    title: "Le savoir spirituel à la portée de tous",
    subtitle:
      "Prêches, enseignements et archives de la communauté Ahmadiyya au Burkina Faso — Majlis Khuddam-ul-Ahmadiyya et Majlis Ansarullah.",
    ctaLabel: "Découvrir les prêches",
    ctaHref: "/preches",
    slides: [
      { url: "/images/hero-home-1.jpg", caption: "Assemblée générale de la communauté" },
      { url: "/images/hero-home-2.jpg", caption: "Session de prêche et d'enseignement" },
      { url: "/images/hero-home-3.jpg", caption: "Service communautaire (Waqar-e-Amal)" },
    ],
  },
  {
    key: "histoire",
    title: "Les archives de l'histoire",
    subtitle:
      "De la fondation de la communauté Ahmadiyya en 1889 à sa présence au Burkina Faso : repères, documents et photographies d'archives.",
    ctaLabel: "Parcourir les catégories",
    ctaHref: "#categories",
    slides: [
      { url: "/images/banner-history.jpg", caption: "Bâtiment ancien de la communauté" },
      { url: "/images/article-history.jpg", caption: "Documents et photographies d'archives" },
    ],
  },
  {
    key: "mka",
    title: "Majlis Khuddam-ul-Ahmadiyya Burkina Faso",
    subtitle:
      "Activités nationales, régionales et locales, Ijtima et Waqar-e-Amal des Khuddam du Burkina Faso.",
    ctaLabel: "Voir les activités",
    ctaHref: "#activites",
    slides: [{ url: "/images/banner-mka.jpg", caption: "Action des Khuddam sur le terrain" }],
  },
  {
    key: "ansar",
    title: "Majlis Ansarullah Burkina Faso",
    subtitle:
      "Présentation, organisation et activités de la Majlis Ansarullah du Burkina Faso.",
    ctaLabel: "Voir les activités",
    ctaHref: "#activites",
    slides: [{ url: "/images/banner-ansar.jpg", caption: "Rassemblement des Ansarullah" }],
  },
];

const PREACHERS = [
  {
    slug: "mouhammadou-sawadogo",
    fullName: "Mouhammadou Sawadogo",
    role: "Prédicateur · Ouagadougou",
    shortBio:
      "Intervient régulièrement sur la prière, la vie familiale et la jeunesse au sein de la Majlis Khuddam-ul-Ahmadiyya de Ouagadougou.",
    biography:
      "Prédicateur de la communauté Ahmadiyya à Ouagadougou. Ses enseignements portent sur la prière, la vie de famille, la jeunesse et la discipline spirituelle. Le présent profil est un emplacement éditable : la photographie et la biographie complète sont renseignées depuis le tableau de bord.",
    photoUrl: "/images/preacher-1.jpg",
  },
  {
    slug: "ibrahim-compaore",
    fullName: "Ibrahim Compaoré",
    role: "Prédicateur · Bobo-Dioulasso",
    shortBio:
      "Enseigne l'histoire de la communauté et les fondements de la foi à Bobo-Dioulasso.",
    biography:
      "Prédicateur basé à Bobo-Dioulasso. Ses interventions réunissent enseignements religieux et repères historiques. Emplacement de photographie disponible : le portrait sera ajouté depuis le tableau de bord.",
    photoUrl: null,
  },
  {
    slug: "abdoul-karim-ouedraogo",
    fullName: "Abdoul Karim Ouédraogo",
    role: "Prédicateur · Koudougou",
    shortBio:
      "Traite des questions communautaires, de la morale et de l'engagement citoyen.",
    biography:
      "Prédicateur de la région du Centre-Ouest. Ses prêches abordent la morale, l'engagement communautaire et la responsabilité des jeunes. Emplacement de photographie disponible.",
    photoUrl: null,
  },
];

const SERMONS: Array<Record<string, unknown>> = [
  {
    slug: "linteriorite-de-la-priere",
    title: "L'intériorité de la prière",
    summary:
      "Enseignement sur l'attention, la régularité et la dimension intérieure de la prière quotidienne.",
    category: "Foi et prière",
    type: "video",
    place: "Ouagadougou",
    coverUrl: "/images/hero-home-2.jpg",
    days: 3,
    preacher: 0,
    body: "Prêche enregistré à Ouagadougou. Le compte rendu détaillé, les références citées et les points abordés seront publiés ici par l'administration depuis le tableau de bord.",
  },
  {
    slug: "la-famille-fondement-de-la-serenite",
    title: "La famille, fondement de la sérénité",
    summary:
      "Réflexion sur les relations familiales, l'éducation et la paix du foyer.",
    category: "Famille",
    type: "video",
    place: "Bobo-Dioulasso",
    coverUrl: "/images/hero-home-1.jpg",
    days: 9,
    preacher: 1,
    body: "Prêche enregistré à Bobo-Dioulasso. Le texte intégral de l'enseignement sera ajouté par l'administration.",
  },
  {
    slug: "la-jeunesse-et-le-sens-de-lengagement",
    title: "La jeunesse et le sens de l'engagement",
    summary:
      "Échange avec les Khuddam sur l'engagement, la discipline et le service communautaire.",
    category: "Jeunesse",
    type: "audio",
    place: "Koudougou",
    coverUrl: "/images/hero-home-3.jpg",
    days: 16,
    preacher: 2,
    body: "Enregistrement audio disponible. La description détaillée sera complétée par l'administration.",
  },
  {
    slug: "le-service-communautaire-comme-discipline",
    title: "Le service communautaire comme discipline",
    summary:
      "Le Waqar-e-Amal présenté comme une école de régularité, d'humilité et de responsabilité.",
    category: "Vie communautaire",
    type: "video",
    place: "Ouagadougou",
    coverUrl: "/images/article-activity.jpg",
    days: 24,
    preacher: 0,
    body: "Conférence suivie d'une séance de questions. Le compte rendu sera publié par l'administration.",
  },
  {
    slug: "les-reperes-de-lhistoire-de-la-communaute",
    title: "Les repères de l'histoire de la communauté",
    summary:
      "Présentation des grandes dates de la communauté Ahmadiyya et de ses califes.",
    category: "Histoire",
    type: "audio",
    place: "Ouagadougou",
    coverUrl: "/images/article-history.jpg",
    days: 33,
    preacher: 1,
    body: "Séance d'histoire. Les références bibliographiques seront listées par l'administration.",
  },
  {
    slug: "la-regularite-dans-les-actes-de-devotion",
    title: "La régularité dans les actes de dévotion",
    summary:
      "Enseignement sur la constance dans les actes d'adoration et la progression par étapes.",
    category: "Foi et prière",
    type: "video",
    place: "Bobo-Dioulasso",
    coverUrl: "/images/hero-home-1.jpg",
    days: 45,
    preacher: 1,
    body: "Prêche hebdomadaire. Description à compléter depuis le tableau de bord.",
  },
  {
    slug: "la-morale-et-la-vie-en-societe",
    title: "La morale et la vie en société",
    summary:
      "Réflexion sur la véracité, la responsabilité et la conduite du croyant dans la cité.",
    category: "Vie communautaire",
    type: "audio",
    place: "Koudougou",
    coverUrl: "/images/banner-ansar.jpg",
    days: 58,
    preacher: 2,
    body: "Enregistrement audio. Le résumé détaillé sera rédigé par l'administration.",
  },
];

const ARTICLES: Array<Record<string, unknown>> = [
  {
    slug: "la-fondation-de-la-communaute-ahmadiyya",
    title: "La fondation de la communauté Ahmadiyya (1889)",
    section: "histoire",
    category: "Histoire de la communauté Ahmadiyya",
    coverUrl: "/images/article-history.jpg",
    days: 6,
    excerpt:
      "Repères sur la fondation de la communauté Ahmadiyya par Mirza Ghulam Ahmad et ses premières années.",
    body: `La communauté Ahmadiyya a été fondée en 1889 par Mirza Ghulam Ahmad (1835-1908) dans la ville de Qadian, dans le Pendjab.

Ce article rassemble les repères vérifiables de la fondation : l'année 1889, la publication de ses premiers écrits, et la constitution de la communauté autour de sa personne.

À la mort de Mirza Ghulam Ahmad en 1908, la direction de la communauté fut assumée par le premier Calife, Hakim Maulana Nur-ud-Din.

L'administration complétera ce texte à partir des sources archivées, en indiquant systématiquement les références utilisées.`,
  },
  {
    slug: "les-califes-de-la-communaute-ahmadiyya",
    title: "Les Califes de la communauté Ahmadiyya",
    section: "histoire",
    category: "Histoire des Califes",
    coverUrl: "/images/banner-history.jpg",
    days: 12,
    excerpt:
      "Liste et repères chronologiques des Califes qui ont dirigé la communauté Ahmadiyya depuis 1908.",
    body: `Depuis 1908, la communauté Ahmadiyya a été dirigée par cinq Califes :

1. Hakim Maulana Nur-ud-Din (1908-1930)
2. Mirza Bashir-ud-Din Mahmood Ahmad (1930-1965)
3. Mirza Nasir Ahmad (1965-1982)
4. Mirza Tahir Ahmad (1982-2003)
5. Mirza Masroor Ahmad (depuis 2003)

Chaque période fera l'objet d'un article détaillé : discours, décisions et documents de référence. Les sources seront précisées dans chaque publication.`,
  },
  {
    slug: "histoire-de-lislam-reperes",
    title: "Histoire de l'Islam : les repères de la rubrique",
    section: "histoire",
    category: "Histoire de l'Islam",
    coverUrl: "/images/article-history.jpg",
    days: 20,
    excerpt:
      "Présentation de la rubrique consacrée à l'histoire de l'Islam et à ses sources.",
    body: `Cette rubrique accueille les publications consacrées à l'histoire de l'Islam : événements fondateurs, personnages, courants et diffusion des savoirs.

Chaque article indique ses sources et sa date de publication. Aucun contenu n'est publié sans référence vérifiable.

L'administration ajoutera progressivement les articles à partir des documents de la bibliothèque.`,
  },
  {
    slug: "ahmadiyya-au-burkina-faso-jalons",
    title: "Ahmadiyya au Burkina Faso : les jalons à documenter",
    section: "histoire",
    category: "Histoire de l'Ahmadiyya au Burkina Faso",
    coverUrl: "/images/article-activity.jpg",
    days: 28,
    excerpt:
      "Article de travail réservé à la documentation des dates, lieux et acteurs de l'Ahmadiyya au Burkina Faso.",
    body: `Cette page est réservée à la documentation de l'histoire de l'Ahmadiyya au Burkina Faso : dates d'installation, premières communautés, ouverture des Majalis locaux et premières assemblées.

Les dates, lieux et noms seront ajoutés par l'administration à partir des archives locales, accompagnés des photographies et des documents d'origine.

Aucune date approximative n'est publiée : seules les informations confirmées par un document apparaîtront ici.`,
  },
  {
    slug: "presentation-de-la-mka-burkina-faso",
    title: "Présentation de la Majlis Khuddam-ul-Ahmadiyya Burkina Faso",
    section: "mka",
    category: "Présentation",
    coverUrl: "/images/banner-mka.jpg",
    days: 5,
    excerpt:
      "Objectifs, champ d'action et organisation de la Majlis Khuddam-ul-Ahmadiyya du Burkina Faso.",
    body: `La Majlis Khuddam-ul-Ahmadiyya est l'organisme de la communauté Ahmadiyya chargé des jeunes et des hommes adultes, constitué en 1938.

Au Burkina Faso, la Majlis Khuddam-ul-Ahmadiyya fédère les Khuddam au niveau national, régional et local, et organise notamment le Waqar-e-Amal (service communautaire), les Ijtima et les activités de formation.

Cette page présente l'organisation, les responsables et les activités de la Majlis. Les noms des responsables et la liste des régions seront renseignés depuis le tableau de bord.`,
  },
  {
    slug: "waqar-e-amal-service-communautaire",
    title: "Waqar-e-Amal : le service communautaire",
    section: "mka",
    category: "Waqar-e-Amal",
    coverUrl: "/images/hero-home-3.jpg",
    days: 15,
    excerpt:
      "Présentation du programme de service communautaire porté par les Khuddam.",
    body: `Le Waqar-e-Amal est le programme de service communautaire de la communauté : travaux d'utilité publique, entretien des lieux de culte, actions environnementales et aide aux populations.

La Majlis Khuddam-ul-Ahmadiyya du Burkina Faso organise ces actions au niveau national, régional et local.

Les comptes rendus, photographies et dates de chaque action sont publiés dans la rubrique Activités.`,
  },
  {
    slug: "presentation-de-la-majlis-ansarullah-bf",
    title: "Présentation de la Majlis Ansarullah Burkina Faso",
    section: "ansar",
    category: "Présentation",
    coverUrl: "/images/banner-ansar.jpg",
    days: 7,
    excerpt:
      "Objectifs et organisation de la Majlis Ansarullah du Burkina Faso.",
    body: `La Majlis Ansarullah est l'organisme de la communauté Ahmadiyya qui regroupe les hommes de plus de quarante ans, constitué en 1957.

Au Burkina Faso, elle organise des réunions régulières, des rassemblements, des Ijtima et des activités spirituelles et sociales.

La liste des responsables, des régions et du calendrier des réunions est mise à jour depuis le tableau de bord.`,
  },
  {
    slug: "ijtima-rassemblements",
    title: "Ijtima : rassemblements et réunions",
    section: "ansar",
    category: "Ijtima",
    coverUrl: "/images/article-activity.jpg",
    days: 18,
    excerpt:
      "Fonction des Ijtima nationaux et régionaux et organisation pratique des rassemblements.",
    body: `Les Ijtima sont des rassemblements périodiques réunissant les membres d'une région ou du pays entier : enseignements, sessions de travail, comptes rendus d'activités et planification.

Les dates, lieux et ordres du jour des prochains Ijtima sont publiés dans la rubrique Actualités et communiqués.`,
  },
  {
    slug: "ouverture-de-la-bibliotheque-numerique",
    title: "Ouverture de la bibliothèque numérique TRESORSPIRITUEL",
    section: "actualites",
    category: "Annonce",
    coverUrl: "/images/hero-home-1.jpg",
    days: 2,
    excerpt:
      "Mise en ligne de la bibliothèque numérique des enseignements, de l'histoire et des activités des Majalis.",
    body: `La bibliothèque numérique TRESORSPIRITUEL est mise en ligne : prêches, articles historiques, activités de la MKA BF et de la Majlis Ansarullah BF, galeries et documents.

Objectif : rendre le savoir spirituel accessible à tous, sur téléphone comme sur ordinateur, avec une recherche rapide et une administration complète.

Les contenus seront ajoutés progressivement par l'équipe éditoriale.`,
  },
  {
    slug: "premiers-enregistrements-publies",
    title: "Premiers enregistrements de prêches publiés",
    section: "actualites",
    category: "Publication",
    coverUrl: "/images/hero-home-2.jpg",
    days: 10,
    excerpt:
      "Mise en ligne des premières vidéos et audios de prêches, classés par prédicateur et par thème.",
    body: `Les premiers enregistrements de prêches sont disponibles dans la rubrique Prêches, avec recherche et filtres par prédicateur, thème et date.

Chaque fiche indique le prédicateur, la date, le lieu et le type de contenu (vidéo ou audio).

D'autres enregistrements seront publiés au fil des semaines.`,
  },
];

const GALLERY: Array<{ section: string; url: string; caption: string }> = [
  { section: "histoire", url: "/images/banner-history.jpg", caption: "Photographie d'archive" },
  { section: "histoire", url: "/images/article-history.jpg", caption: "Documents conservés" },
  { section: "histoire", url: "/images/hero-home-1.jpg", caption: "Assemblée générale" },
  { section: "mka", url: "/images/banner-mka.jpg", caption: "Action des Khuddam" },
  { section: "mka", url: "/images/hero-home-3.jpg", caption: "Waqar-e-Amal" },
  { section: "mka", url: "/images/article-activity.jpg", caption: "Réunion de Majlis" },
  { section: "ansar", url: "/images/banner-ansar.jpg", caption: "Rassemblement des Ansarullah" },
  { section: "ansar", url: "/images/hero-home-2.jpg", caption: "Session d'enseignement" },
];

const daysAgo = (d: number) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

/**
 * Initialisation idempotente : appelée par /api/health et /api/seed.
 * Ne s'exécute qu'une fois (flag `seeded` dans la table settings).
 */
export async function ensureSeeded(): Promise<{ seeded: boolean }> {
  const flag = await db
    .select()
    .from(settings)
    .where(eq(settings.key, "seeded"))
    .limit(1);
  if (flag.length && flag[0].value === "1") return { seeded: false };

  // 1. administrateur initial
  const existingAdmins = await db.select({ id: admins.id }).from(admins).limit(1);
  if (!existingAdmins.length) {
    const email = process.env.ADMIN_EMAIL || "admin@tresorspirituel.bf";
    const password = process.env.ADMIN_PASSWORD || "TresorSpirituel2026!";
    await db.insert(admins).values({
      email,
      name: "Administrateur",
      passwordHash: hashPassword(password),
      role: "superadmin",
      active: true,
    });
  }

  // 2. paramètres
  for (const [key, value] of Object.entries(ALL_SETTINGS)) {
    await db
      .insert(settings)
      .values({ key, value })
      .onConflictDoNothing({ target: settings.key });
  }

  // 3. bannières indépendantes
  for (let i = 0; i < BANNERS.length; i++) {
    const b = BANNERS[i];
    const [row] = await db
      .insert(banners)
      .values({
        key: b.key,
        title: b.title,
        subtitle: b.subtitle,
        ctaLabel: b.ctaLabel,
        ctaHref: b.ctaHref,
        active: true,
        intervalMs: 5000,
        sortOrder: i,
      })
      .onConflictDoNothing({ target: banners.key })
      .returning({ id: banners.id });
    if (row) {
      await db.insert(bannerSlides).values(
        b.slides.map((s, idx) => ({
          bannerId: row.id,
          url: s.url,
          caption: s.caption,
          sortOrder: idx,
        }))
      );
    }
  }

  // 4. prédicateurs
  for (const p of PREACHERS) {
    await db
      .insert(preachers)
      .values({ ...p, active: true })
      .onConflictDoNothing({ target: preachers.slug });
  }
  const allPreachers = await db.select().from(preachers);
  const bySlug = new Map(allPreachers.map((p) => [p.slug, p.id]));

  // 5. prêches
  const preacherSlugs = PREACHERS.map((p) => p.slug);
  for (const s of SERMONS) {
    const slug = s.slug as string;
    await db
      .insert(sermons)
      .values({
        slug,
        title: s.title as string,
        summary: s.summary as string,
        body: s.body as string,
        category: s.category as string,
        type: s.type as string,
        place: s.place as string,
        coverUrl: s.coverUrl as string,
        preacherId: bySlug.get(preacherSlugs[s.preacher as number]) ?? null,
        status: "published",
        publishedAt: daysAgo(s.days as number),
        views: 0,
      })
      .onConflictDoNothing({ target: sermons.slug });
  }

  // 6. articles
  for (const a of ARTICLES) {
    await db
      .insert(articles)
      .values({
        slug: a.slug as string,
        title: a.title as string,
        section: a.section as string,
        category: a.category as string,
        coverUrl: a.coverUrl as string,
        excerpt: a.excerpt as string,
        body: a.body as string,
        status: "published",
        publishedAt: daysAgo(a.days as number),
      })
      .onConflictDoNothing({ target: articles.slug });
  }

  // 7. galeries
  const existingMedia = await db.select({ id: media.id }).from(media).limit(1);
  if (!existingMedia.length) {
    await db.insert(media).values(
      GALLERY.map((g, i) => ({
        section: g.section,
        kind: "image" as const,
        url: g.url,
        caption: g.caption,
        sortOrder: i,
      }))
    );
  }

  await db
    .insert(settings)
    .values({ key: "seeded", value: "1" })
    .onConflictDoUpdate({ target: settings.key, set: { value: "1" } });

  return { seeded: true };
}
