import { sql } from "drizzle-orm";
import { db } from "@/db";

export const GROUPES = ["Khuddam", "Atfal", "Lajna", "Nasirat", "Ansarullah", "Enfants (moins de 7 ans)"];

export const numero = (id: number) => "TS-" + String(id).padStart(6, "0");

export function age(naissance: string): number {
  const n = new Date(naissance);
  const j = new Date();
  let a = j.getFullYear() - n.getFullYear();
  if (j.getMonth() < n.getMonth() || (j.getMonth() === n.getMonth() && j.getDate() < n.getDate())) a--;
  return a;
}

/** Organisation selon le sexe et l'age. Modifier les limites ici si besoin. */
export function groupe(sexe: string, naissance: string): string {
  const a = age(naissance);
  if (a < 7) return GROUPES[5];
  if (sexe === "F") return a <= 15 ? "Nasirat" : "Lajna";
  if (a <= 15) return "Atfal";
  return a <= 40 ? "Khuddam" : "Ansarullah";
}

export async function preparerTable() {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS recensement (
      id serial PRIMARY KEY,
      last_name varchar(120) NOT NULL,
      first_name varchar(160) NOT NULL,
      birth_date varchar(10) NOT NULL,
      sex varchar(1) NOT NULL,
      country varchar(100) NOT NULL,
      region varchar(160) NOT NULL,
      jamaat varchar(160) NOT NULL,
      whatsapp varchar(30) NOT NULL,
      missionary varchar(200),
      story text,
      created_at timestamp NOT NULL DEFAULT now()
    )`);
}
