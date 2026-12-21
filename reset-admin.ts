import "dotenv/config"; 
import { db } from "./src/db"; 
import { admins } from "./src/db/schema"; 
import { hashPassword } from "./src/lib/password"; 
async function main() { 
  const email = process.argv[2]; 
  const password = process.argv[3]; 
  const rows = await db.select().from(admins); 
  console.log("Comptes admin :", rows.map(function (r) { return r.email; })); 
  if (email) { 
    if (password) { 
      await db.update(admins).set({ email: email, passwordHash: hashPassword(password), active: true }); 
      console.log("Compte mis a jour :", email); 
    } 
  } 
  process.exit(0); 
} 
main(); 
