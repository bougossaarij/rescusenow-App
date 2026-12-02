import fs from "node:fs";
import path from "node:path";
import { pool } from "./pool";

const migrationsDir = path.resolve(__dirname, "../../migrations");

async function migrate(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("CREATE SCHEMA IF NOT EXISTS dispatch");
    await client.query(`
      CREATE TABLE IF NOT EXISTS dispatch.schema_migrations (
        name       TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);

    const result = await client.query<{ name: string }>(
      "SELECT name FROM dispatch.schema_migrations",
    );
    const applied = new Set(result.rows.map((row) => row.name));
    const files = fs
      .readdirSync(migrationsDir)
      .filter((file) => file.endsWith(".sql"))
      .sort();

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`déjà appliquée : ${file}`);
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(
          "INSERT INTO dispatch.schema_migrations (name) VALUES ($1)",
          [file],
        );
        await client.query("COMMIT");
        console.log(`appliquée : ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }
  } finally {
    client.release();
  }
}

migrate()
  .then(() => pool.end())
  .catch(async (error: unknown) => {
    console.error("Échec de la migration :", error);
    process.exitCode = 1;
    await pool.end();
  });
