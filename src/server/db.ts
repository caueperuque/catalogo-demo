import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { connection } from "next/server";

type Row = Record<string, unknown>;
type Run = (text: string, params: unknown[]) => Promise<Row[]>;

let pending: Promise<Run> | undefined;

/**
 * Em produção fala com o Neon por HTTP (DATABASE_URL). Sem a variável, e só fora de
 * produção, usa um Postgres embutido em arquivo (.pglite), para desenvolver sem conta nenhuma.
 */
const connect = async (): Promise<Run> => {
  const url = process.env.DATABASE_URL;

  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    return (text, params) => sql.query(text, params) as Promise<Row[]>;
  }

  if (process.env.NODE_ENV === "production" && !process.env.CATALOGO_BANCO_LOCAL) {
    throw new Error("DATABASE_URL não está configurada.");
  }

  const { PGlite } = await import("@electric-sql/pglite");
  const db = new PGlite(path.join(process.cwd(), ".pglite"));
  await db.exec(await readFile(path.join(process.cwd(), "db/schema.sql"), "utf8"));
  return async (text, params) => (await db.query<Row>(text, params)).rows;
};

export const query = async <T = Row>(text: string, params: unknown[] = []) => {
  // Toda consulta é feita na hora do pedido, nunca na montagem antecipada da página.
  await connection();
  pending ??= connect();
  const run = await pending;
  return run(text, params) as Promise<T[]>;
};
