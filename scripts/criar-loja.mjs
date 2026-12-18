#!/usr/bin/env node
/**
 * Gera o SQL que cria uma loja no catálogo (ou troca a senha de uma que já existe).
 * A senha é digitada aqui e só o hash sai no SQL; cole o resultado no SQL Editor do Neon.
 *
 *   node scripts/criar-loja.mjs            cria uma loja
 *   node scripts/criar-loja.mjs --senha    troca a senha de uma loja
 */
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const CATEGORIAS = ["Blusas", "Calças e shorts", "Vestidos", "Conjuntos", "Casacos", "Acessórios"];
const TAMANHOS = ["PP", "P", "M", "G", "GG", "36", "38", "40", "42", "44", "Único"];
const RESERVADOS = ["painel", "entrar", "api", "admin", "loja", "lojas"];

// Com as respostas vindas de um arquivo ou de outro comando, lê tudo antes: linha a linha elas se perdem.
const piped = process.stdin.isTTY ? null : (await new Response(process.stdin).text()).split("\n");
const rl = piped ? null : createInterface({ input: process.stdin, output: process.stderr });
const ask = async (question, fallback = "") => {
  const label = `${question}${fallback ? ` [${fallback}]` : ""}: `;
  const answer = piped ? (piped.shift() ?? "") : await rl.question(label);
  return answer.trim() || fallback;
};
const quote = (value) => `'${String(value).replaceAll("'", "''")}'`;
const slugify = (value) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const hash = (password) => {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
};
const askPassword = async () => {
  const password = await ask("Senha do painel (mínimo de 10 caracteres)");
  if (password.length < 10) throw new Error("A senha precisa ter pelo menos 10 caracteres.");
  return password;
};

try {
  if (process.argv.includes("--senha")) {
    const slug = await ask("Link da loja (a palavra que vem depois da barra)");
    console.log(`update lojas set senha_hash = ${quote(hash(await askPassword()))}, tentativas = 0, bloqueada_ate = null where slug = ${quote(slug)};`);
  } else {
    const nome = await ask("Nome da loja");
    if (!nome) throw new Error("Informe o nome da loja.");
    const slug = slugify(await ask("Link da loja: a palavra que vem depois da barra, não o endereço da rua", slugify(nome)));
    if (!slug || RESERVADOS.includes(slug)) throw new Error("Esse link não pode ser usado.");
    if (slug.length > 30) throw new Error("Link longo demais: use até 30 letras, como o nome da loja.");
    const whatsapp = (await ask("WhatsApp com DDD, só números")).replace(/\D/g, "");
    if (whatsapp.length < 10 || whatsapp.length > 11) throw new Error("WhatsApp deve ter DDD e número (10 ou 11 dígitos).");
    const ramo = await ask("Ramo", "Moda feminina");
    const cidade = await ask("Cidade", "Presidente Prudente, SP");
    const endereco = await ask("Endereço da loja física: rua, número e bairro (opcional)");
    const titulo = await ask("Frase da capa", "Novidades toda semana.");
    const subtitulo = await ask("Texto abaixo da frase", "Escolha a peça, o tamanho e a cor. A gente confirma a disponibilidade pelo WhatsApp.");
    const instagram = (await ask("Instagram (opcional, sem @)")).replace(/^@/, "");
    const categorias = (await ask("Categorias, separadas por vírgula", CATEGORIAS.join(", ")))
      .split(",").map((name) => name.trim()).filter(Boolean).map((name) => ({ id: slugify(name), name }));
    const senha = await askPassword();

    console.log(
      `insert into lojas (slug, nome, ramo, titulo, subtitulo, cidade, endereco, whatsapp, instagram, categorias, tamanhos, senha_hash) values (\n  ` +
        [slug, nome, ramo, titulo, subtitulo, cidade, endereco, `55${whatsapp}`].map(quote).join(", ") +
        `, ${instagram ? quote(instagram) : "null"},\n  ${quote(JSON.stringify(categorias))}::jsonb, ${quote(JSON.stringify(TAMANHOS))}::jsonb,\n  ${quote(hash(senha))}\n);`,
    );
    console.error(`\nCole o SQL acima no SQL Editor do Neon. A loja abre em /${slug} e o painel em /${slug}/painel.`);
  }
} catch (error) {
  console.error(`\n${error.message}`);
  process.exitCode = 1;
} finally {
  rl?.close();
}
