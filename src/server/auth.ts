import "server-only";
import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const SESSION_DAYS = 30;
const cookieName = (slug: string) => `painel_${slug}`;

const secret = () => {
  const value = process.env.SESSION_SECRET;
  if (value && value.length >= 32) return value;
  if (process.env.NODE_ENV === "production" && !process.env.CATALOGO_BANCO_LOCAL) {
    throw new Error("SESSION_SECRET precisa ter pelo menos 32 caracteres.");
  }
  return "segredo-apenas-para-desenvolvimento-local";
};

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("hex");

/** Confere a senha contra o formato gravado pelo script de criação de loja: `salt:hash` em hexadecimal. */
export const verifyPassword = async (password: string, stored: string) => {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = (await scryptAsync(password, Buffer.from(salt, "hex"), expected.length)) as Buffer;
  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

export const startSession = async (slug: string) => {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `${slug}.${expires}`;
  (await cookies()).set(cookieName(slug), `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
};

export const endSession = async (slug: string) => {
  (await cookies()).delete(cookieName(slug));
};

/** Verdadeiro quando o navegador tem uma sessão válida do painel desta loja. */
export const hasSession = async (slug: string) => {
  // A validade depende da hora do pedido: nunca é calculada antes, na montagem da página.
  await connection();
  const value = (await cookies()).get(cookieName(slug))?.value;
  if (!value) return false;

  const cut = value.lastIndexOf(".");
  const payload = value.slice(0, cut);
  const signature = Buffer.from(value.slice(cut + 1), "hex");
  const expected = Buffer.from(sign(payload), "hex");
  if (signature.length !== expected.length || !timingSafeEqual(signature, expected)) return false;

  const [owner, expires] = payload.split(".");
  return owner === slug && Number(expires) > Date.now();
};
