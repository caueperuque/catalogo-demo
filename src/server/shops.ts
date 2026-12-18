import "server-only";
import type { Product, ProductColor, Store } from "@/data/store";
import type { SavedOptions } from "@/lib/options-store";
import { query } from "./db";

type ShopRow = {
  slug: string;
  nome: string;
  ramo: string;
  titulo: string;
  subtitulo: string;
  cidade: string;
  endereco: string;
  whatsapp: string;
  instagram: string | null;
  categorias: Store["categories"];
  tamanhos: string[];
  cores: ProductColor[];
};

type ProductRow = {
  id: string;
  codigo: number | null;
  nome: string;
  descricao: string;
  preco: number;
  categoria: string;
  tamanhos: string[];
  cores: ProductColor[];
  foto: string | null;
  selo: string | null;
  esgotada: boolean;
};

export type Shop = { store: Store; products: Product[]; options: SavedOptions };

const NEUTRAL_BRAND = { light: "#1d1d1f", dark: "#f5f5f7", onLight: "#ffffff", onDark: "#000000" };
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const toProduct = (row: ProductRow): Product => ({
  id: row.id,
  code: row.codigo ?? undefined,
  name: row.nome,
  description: row.descricao,
  price: row.preco,
  categoryId: row.categoria,
  sizes: row.tamanhos,
  colors: row.cores,
  image: row.foto ?? undefined,
  tag: row.selo ?? undefined,
  soldOut: row.esgotada,
});

/** Loja, peças (mais novas primeiro) e listas salvas de tamanhos e cores. Nunca devolve a senha. */
export const getShop = async (slug: string): Promise<Shop | null> => {
  if (!SLUG.test(slug)) return null;

  const [shop] = await query<ShopRow>(
    `select slug, nome, ramo, titulo, subtitulo, cidade, endereco, whatsapp, instagram, categorias, tamanhos, cores
       from lojas where slug = $1`,
    [slug],
  );
  if (!shop) return null;

  const products = await query<ProductRow>(
    `select id, codigo, nome, descricao, preco, categoria, tamanhos, cores, foto, selo, esgotada
       from pecas where loja = $1 order by criada_em desc`,
    [slug],
  );

  return {
    store: {
      name: shop.nome,
      kind: shop.ramo,
      headline: shop.titulo,
      tagline: shop.subtitulo,
      city: shop.cidade,
      address: shop.endereco || undefined,
      whatsapp: shop.whatsapp,
      instagram: shop.instagram ?? undefined,
      brand: NEUTRAL_BRAND,
      categories: shop.categorias,
      sizeOptions: shop.tamanhos,
    },
    products: products.map(toProduct),
    options: { sizes: shop.tamanhos, colors: shop.cores },
  };
};

/** Grava a peça e devolve o código dela; peça nova recebe o próximo número da loja. */
export const upsertProduct = async (slug: string, product: Product) => {
  const [row] = await query<{ codigo: number }>(
    `insert into pecas (id, loja, codigo, nome, descricao, preco, categoria, tamanhos, cores, foto, selo, esgotada)
     values ($1, $2, (select coalesce(max(codigo), 0) + 1 from pecas where loja = $2),
             $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10, $11)
     on conflict (id) do update set
       codigo = coalesce(pecas.codigo, excluded.codigo),
       nome = excluded.nome, descricao = excluded.descricao, preco = excluded.preco,
       categoria = excluded.categoria, tamanhos = excluded.tamanhos, cores = excluded.cores,
       foto = excluded.foto, selo = excluded.selo, esgotada = excluded.esgotada
     where pecas.loja = excluded.loja
     returning codigo`,
    [
      product.id,
      slug,
      product.name,
      product.description,
      product.price,
      product.categoryId,
      JSON.stringify(product.sizes),
      JSON.stringify(product.colors),
      product.image ?? null,
      product.tag ?? null,
      product.soldOut ?? false,
    ],
  );
  return row?.codigo;
};

export const deleteProduct = (slug: string, id: string) =>
  query(`delete from pecas where loja = $1 and id = $2`, [slug, id]);

export const updateSoldOut = (slug: string, id: string, soldOut: boolean) =>
  query(`update pecas set esgotada = $3 where loja = $1 and id = $2`, [slug, id, soldOut]);

export const updateOptions = (slug: string, options: SavedOptions) =>
  query(`update lojas set tamanhos = $2::jsonb, cores = $3::jsonb where slug = $1`, [
    slug,
    JSON.stringify(options.sizes),
    JSON.stringify(options.colors),
  ]);

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export type LoginCheck = { hash: string; locked: boolean } | null;

export const getLogin = async (slug: string): Promise<LoginCheck> => {
  if (!SLUG.test(slug)) return null;
  const [row] = await query<{ senha_hash: string; locked: boolean }>(
    `select senha_hash, coalesce(bloqueada_ate > now(), false) as locked from lojas where slug = $1`,
    [slug],
  );
  return row ? { hash: row.senha_hash, locked: row.locked } : null;
};

/** Depois de 5 senhas erradas seguidas, o painel fica travado por 15 minutos. */
export const registerLoginFailure = (slug: string) =>
  query(
    `update lojas set
       tentativas = case when tentativas + 1 >= $2 then 0 else tentativas + 1 end,
       bloqueada_ate = case when tentativas + 1 >= $2 then now() + make_interval(mins => $3) else bloqueada_ate end
     where slug = $1`,
    [slug, MAX_ATTEMPTS, LOCK_MINUTES],
  );

export const registerLoginSuccess = (slug: string) =>
  query(`update lojas set tentativas = 0, bloqueada_ate = null where slug = $1`, [slug]);
