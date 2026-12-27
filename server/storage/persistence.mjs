// Onde as contas são guardadas. O resto do servidor não sabe qual é: só chama load() e save().
//
// - Arquivo JSON (padrão): data/users.json. Bom para rodar no PC ou num servidor com disco.
// - Postgres: quando existe a variável DATABASE_URL (ex.: banco grátis do Neon ou do Supabase).
//   Serve para hospedagens grátis que apagam os arquivos a cada reinício, como o Render.
//
// No Postgres o documento inteiro fica numa linha só (coluna jsonb). Para um portal com algumas
// milhares de contas isso é simples e rápido; se crescer muito, dá para trocar por tabelas.

import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

export function filePersistence(filePath) {
  return {
    description: `arquivo ${filePath}`,
    async load(key) {
      try {
        return JSON.parse(await readFile(keyedPath(filePath, key), "utf8"));
      } catch (error) {
        if (error.code === "ENOENT") return null;
        throw new Error(`Não consegui ler ${keyedPath(filePath, key)}: ${error.message}`);
      }
    },
    async save(key, value) {
      const path = keyedPath(filePath, key);
      await mkdir(dirname(path), { recursive: true });
      // escreve num temporário e renomeia: nunca deixa o arquivo pela metade
      const temporaryPath = `${path}.${process.pid}.tmp`;
      await writeFile(temporaryPath, JSON.stringify(value, null, 2));
      await rename(temporaryPath, path);
    },
    async close() {},
  };
}

/** "users" → data/users.json; outras chaves → data/<chave>.json, na mesma pasta. */
function keyedPath(filePath, key) {
  return key === "users" ? filePath : `${dirname(filePath)}/${key}.json`;
}

export async function postgresPersistence(connectionString) {
  const { default: pg } = await import("pg");
  const needsTls = !/localhost|127\.0\.0\.1/.test(connectionString) && !/sslmode=disable/.test(connectionString);
  const pool = new pg.Pool({
    connectionString,
    max: 3,
    ssl: needsTls ? { rejectUnauthorized: true } : undefined,
    idleTimeoutMillis: 30_000,
  });
  // bancos grátis desligam conexões paradas: o erro numa conexão ociosa não pode derrubar o servidor
  pool.on("error", (error) => console.error("Conexão com o banco caiu (vai reconectar):", error.message));
  await pool.query(`CREATE TABLE IF NOT EXISTS portal_store (
    key text PRIMARY KEY,
    value jsonb NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
  )`);
  return {
    description: "banco Postgres (DATABASE_URL)",
    async load(key) {
      const result = await pool.query("SELECT value FROM portal_store WHERE key = $1", [key]);
      return result.rows[0]?.value ?? null;
    },
    async save(key, value) {
      await pool.query(
        `INSERT INTO portal_store (key, value, updated_at) VALUES ($1, $2, now())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [key, JSON.stringify(value)],
      );
    },
    async close() {
      await pool.end();
    },
  };
}

/** Escolhe pelo ambiente: DATABASE_URL usa o Postgres, senão o arquivo. */
export async function createPersistence({ filePath, databaseUrl = process.env.DATABASE_URL }) {
  return databaseUrl ? postgresPersistence(databaseUrl) : filePersistence(filePath);
}
