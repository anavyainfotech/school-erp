import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import { schools } from "../src/lib/turso/schema";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
});

const db = drizzle(client);

async function seed() {
  try {
    await db.insert(schools).values({ id: "school-default", name: "My School" }).run();
    console.log("School added successfully");
  } catch (err) {
    console.error("Error adding school:", err);
  }
}

seed();
