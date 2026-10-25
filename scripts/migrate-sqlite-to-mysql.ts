import "dotenv/config";
import path from "path";
import fs from "fs";
import Database from "better-sqlite3";
import { db, initDatabase, describeDatabase, closeDatabase } from "../db.ts";

/**
 * One-time migration: copy existing data from the old `database.sqlite` file
 * into the MySQL/MariaDB database used by XAMPP.
 *
 * Usage:  npm run migrate:sqlite
 *
 * It is safe to run more than once (rows are upserted by primary key).
 */

const TABLES = [
  "students",
  "broadcasts",
  "support_messages",
  "credentials",
  "config",
  "issuers",
  "student_profiles",
  "employers",
  "jobs",
  "verification_history",
] as const;

async function main() {
  const sqlitePath = path.resolve(process.cwd(), process.env.SQLITE_PATH || "database.sqlite");

  if (!fs.existsSync(sqlitePath)) {
    console.error(`SQLite file not found: ${sqlitePath}`);
    console.error("Nothing to migrate. Set SQLITE_PATH to point at a different file if needed.");
    process.exit(1);
  }

  console.log(`Migrating ${sqlitePath}  ->  MySQL ${describeDatabase()}`);

  await initDatabase();

  const sqlite = new Database(sqlitePath, { readonly: true });

  try {
    for (const table of TABLES) {
      const rows = sqlite.prepare(`SELECT * FROM "${table}"`).all() as Record<string, any>[];

      if (rows.length === 0) {
        console.log(`  ${table}: 0 rows (skipped)`);
        continue;
      }

      for (const row of rows) {
        const columns = Object.keys(row);
        const columnList = columns.map((c) => `\`${c}\``).join(", ");
        const placeholders = columns.map(() => "?").join(", ");
        const values = columns.map((c) => row[c]);

        await db
          .prepare(`REPLACE INTO \`${table}\` (${columnList}) VALUES (${placeholders})`)
          .run(...values);
      }

      console.log(`  ${table}: ${rows.length} rows migrated`);
    }

    console.log("\nDone. Your SQLite file was left untouched as a backup.");
  } finally {
    sqlite.close();
    await closeDatabase();
  }
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
