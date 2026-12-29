import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, media, preachers, sermons, settings } from "@/db/schema";

export const dynamic = "force-dynamic";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://tr-sor-spirituel.vercel.app"
).replace(/\/$/, "");

function extractDriveId(url: string | null | undefined): string | null {
  if (!url) return null;
  const m =
    url.match(/\/d\/([a-zA-Z0-9_-]{10,})/) ||
    url.match(/[?&]id=([a-zA-Z0-9_-]{10,})/) ||
    url.match(/\/api\/drive\/stream\/([a-zA-Z0-9_-]{10,})/);
  return m ? m[1] : null;
}

function toStreamUrl(url: string | null | undefined): string {
  const id = extractDriveId(url);
  if (id) return `${SITE_URL}/api/drive/stream/${id}`;
  return url || "";
}

function toAbsoluteUrl(url: string | null | undefined, fallback: string): string {
  if (!url) return fallback;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/")) return `${SITE_URL}${url}`;
  return fallback;
}

export async function GET() {
  try {
    const [settingsRows, preacherRows, sermonRows, articleRows, mediaRows] =
      await Promise.all([
        db.select().from(settings),
        db.select().from(preachers).where(eq(preachers.active, true)),
        db
          .select()
          .from(sermons)
          .where(eq(sermons.status, "published"))
          .orderBy(desc(sermons.publishedAt), desc(sermons.id)),
        db
          .select()
          .from(articles)
          .where(eq(articles.status, "published"))
          .orderBy(desc(articles.publishedAt), desc(articles.id)),
        db.select().from(media),
      ]);

    const cfg: Record<string, string> = {};
    for (const row of settingsRows) {
      cfg[row.key] = row.value || "";
    }

    const preacherMap = new Map(preacherRows.map((p) => [p.id, p]));

    const formattedPreachers = preacherRows.map((p) => ({
      id: p.id,
      slug: p.slug,
      fullName: p.fullName,
      role: p.role || "Prédicateur",
      photo: toAbsoluteUrl(p.photoUrl, "img/preacher_oumar.jpg"),
      bio:
        p.biography ||
        p.shortBio ||
        "Prédicateur et enseignant au sein de la bibliothèque numérique Trésor Spirituel.",
    }));

    const formattedSermons = sermonRows.map((s) => {
      const pr = s.preacherId ? preacherMap.get(s.preacherId) : undefined;
      const rawAudio = s.audioUrl || s.videoUrl || "";
      return {
        id: `sermon_${s.id}`,
        numId: s.id,
        slug: s.slug,
        title: s.title,
        category: (s.category || "").trim() || "Enseignement",
        place: (s.place || "").trim(),
        preacher: pr?.fullName || "Oumar Moaz Coulibaly",
        driveId: extractDriveId(rawAudio) || "",
        streamUrl: toStreamUrl(rawAudio),
        cover: toAbsoluteUrl(s.coverUrl, "img/preacher_oumar.jpg"),
        publishedAt: s.publishedAt ? s.publishedAt.toISOString() : null,
      };
    });

    const historyArticles = articleRows
      .filter((a) => a.section === "histoire")
      .map((a) => {
        const linked = mediaRows.filter(
          (m) => m.articleId === a.id || (m.articleId == null && m.section === "histoire")
        );
        const imgs = linked
          .filter((m) => m.kind === "image" && m.url.startsWith("http"))
          .map((m) => m.url);
        const cover = toAbsoluteUrl(a.coverUrl, "img/histoire_1.jpg");
        const images = imgs.length > 0 ? Array.from(new Set([cover, ...imgs])).slice(0, 4) : [cover];
        const audioMedia = linked.find((m) => m.kind === "audio");
        const videoMedia = linked.find((m) => m.kind === "video");
        return {
          id: `histoire_${a.id}`,
          slug: a.slug,
          title: a.title,
          category: a.category || "Histoire",
          date: a.publishedAt
            ? a.publishedAt.toLocaleDateString("fr-FR", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })
            : "",
          excerpt: a.excerpt || a.body || "",
          images,
          audioId: audioMedia ? `histoire_${a.id}_audio` : "",
          audioStreamUrl: audioMedia ? toStreamUrl(audioMedia.url) : "",
          youtubeUrl: videoMedia ? videoMedia.url : "",
        };
      });

    const phone = cfg.contact_phone || "+226 57294745";
    const phoneRaw = phone.replace(/\s+/g, "");

    const payload = {
      syncedAt: new Date().toISOString(),
      site: {
        name: cfg.site_name || "Trésor Spirituel",
        tagline: cfg.site_tagline || "Le savoir spirituel à la portée de tous",
        url: SITE_URL,
        email: cfg.contact_email || "aalidou208@gmail.com",
        phone,
        phoneRaw,
        whatsapp: cfg.whatsapp_url || `https://wa.me/${phoneRaw.replace(/^\+/, "")}`,
        address: cfg.contact_address || "Ouagadougou, Burkina Faso",
        footerNote:
          cfg.footer_note ||
          "Bibliothèque numérique des enseignements spirituels, de l'histoire de la communauté Ahmadiyya et des activités de la Majlis Khuddam-ul-Ahmadiyya et de la Majlis Ansarullah du Burkina Faso.",
      },
      preachers: formattedPreachers,
      sermons: formattedSermons,
      history: historyArticles,
      organizations: [
        {
          key: "mka",
          title: "Majlis Khuddam-ul-Ahmadiyya Burkina Faso",
          shortTitle: "MKA BF",
          image: "img/banner_mka.jpg",
          description:
            "Organisation de la jeunesse masculine de la communauté musulmane Ahmadiyya du Burkina Faso : formation spirituelle, Waqar-e-Amal (service communautaire), Ijtima, conférences et activités nationales, régionales et locales.",
          pillars: [
            "Waqar-e-Amal & solidarité",
            "Ijtima national & régional",
            "Éducation spirituelle & morale",
            "Conférences et rassemblements",
          ],
        },
        {
          key: "ansar",
          title: "Majlis Ansarullah Burkina Faso",
          shortTitle: "Ansarullah BF",
          image: "img/banner_ansar.jpg",
          description:
            "Organisation des aînés de la communauté musulmane Ahmadiyya du Burkina Faso : encadrement spirituel, transmission du savoir, réunions nationales et régionales, Ijtima et actions sociales.",
          pillars: [
            "Encadrement & transmission",
            "Ijtima annuel des Ansar",
            "Sessions d'enseignement",
            "Engagement communautaire",
          ],
        },
      ],
    };

    return NextResponse.json(payload, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Impossible de charger le catalogue" },
      { status: 500, headers: { "Access-Control-Allow-Origin": "*" } }
    );
  }
}
