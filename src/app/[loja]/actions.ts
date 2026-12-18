"use server";

import { redirect } from "next/navigation";
import type { Product, ProductColor } from "@/data/store";
import type { SavedOptions } from "@/lib/options-store";
import { endSession, hasSession, startSession, verifyPassword } from "@/server/auth";
import { storePhoto } from "@/server/photos";
import {
  deleteProduct,
  getLogin,
  getShop,
  registerLoginFailure,
  registerLoginSuccess,
  updateOptions,
  updateSoldOut,
  upsertProduct,
} from "@/server/shops";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEX = /^#[0-9a-f]{6}$/i;
const SIGNED_OUT = "Sua sessão terminou. Entre de novo para continuar.";
const FAILED = "Não deu para salvar agora. Confira a conexão e tente de novo.";

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

const cleanSizes = (value: unknown) =>
  Array.isArray(value)
    ? value
        .map((size) => text(size, 20))
        .filter(Boolean)
        .slice(0, 60)
    : [];

const cleanColors = (value: unknown): ProductColor[] =>
  Array.isArray(value)
    ? value
        .map((color) => ({ name: text(color?.name, 40), hex: text(color?.hex, 7) }))
        .filter((color) => color.name && HEX.test(color.hex))
        .slice(0, 60)
    : [];

export const signIn = async (slug: string, _previous: string, form: FormData): Promise<string> => {
  const password = form.get("senha");
  if (typeof password !== "string" || !password) return "Digite a senha do painel.";
  const login = await getLogin(slug);
  if (!login) return "Loja não encontrada.";
  if (login.locked) return "Muitas tentativas seguidas. Espere 15 minutos e tente de novo.";

  if (typeof password !== "string" || !(await verifyPassword(password, login.hash))) {
    await registerLoginFailure(slug);
    return "Senha incorreta. Confira e tente de novo.";
  }

  await registerLoginSuccess(slug);
  await startSession(slug);
  redirect(`/${slug}/painel`);
};

export const signOut = async (slug: string) => {
  await endSession(slug);
  redirect(`/${slug}`);
};

/** Grava a peça. Foto nova chega como data URL e volta como endereço público. */
export const saveProductAction = async (slug: string, input: Product): Promise<ActionResult<Product>> => {
  if (!(await hasSession(slug))) return { ok: false, error: SIGNED_OUT };

  try {
    const shop = await getShop(slug);
    if (!shop) return { ok: false, error: "Loja não encontrada." };

    const name = text(input.name, 120);
    const price = Math.round(Number(input.price));
    const sizes = cleanSizes(input.sizes);
    const colors = cleanColors(input.colors);
    const categoryOk = shop.store.categories.some(({ id }) => id === input.categoryId);
    if (!UUID.test(input.id) || !name || !Number.isFinite(price) || price < 0 || price > 99_999_999 || !categoryOk) {
      return { ok: false, error: "Confira o nome, o preço e a categoria da peça." };
    }

    let image: string | undefined;
    if (typeof input.image === "string" && input.image) {
      const current = shop.products.find(({ id }) => id === input.id)?.image;
      // Só aceita a foto que a peça já tinha ou uma foto nova enviada agora.
      if (input.image.startsWith("data:")) image = await storePhoto(slug, input.id, input.image);
      else if (input.image === current) image = current;
    }

    const product: Product = {
      id: input.id.toLowerCase(),
      name,
      description: text(input.description, 600),
      price,
      categoryId: input.categoryId,
      sizes,
      colors,
      image,
      tag: text(input.tag, 24) || undefined,
      soldOut: input.soldOut === true,
    };
    const code = await upsertProduct(slug, product);
    return { ok: true, data: { ...product, code } };
  } catch (error) {
    console.error("saveProduct", error);
    return { ok: false, error: FAILED };
  }
};

export const removeProductAction = async (slug: string, id: string): Promise<ActionResult> => {
  if (!(await hasSession(slug))) return { ok: false, error: SIGNED_OUT };
  if (!UUID.test(id)) return { ok: false, error: "Peça não encontrada." };

  try {
    await deleteProduct(slug, id);
    return { ok: true, data: undefined };
  } catch (error) {
    console.error("removeProduct", error);
    return { ok: false, error: FAILED };
  }
};

export const setSoldOutAction = async (slug: string, id: string, soldOut: boolean): Promise<ActionResult> => {
  if (!(await hasSession(slug))) return { ok: false, error: SIGNED_OUT };
  if (!UUID.test(id)) return { ok: false, error: "Peça não encontrada." };

  try {
    await updateSoldOut(slug, id, soldOut === true);
    return { ok: true, data: undefined };
  } catch (error) {
    console.error("setSoldOut", error);
    return { ok: false, error: FAILED };
  }
};

export const saveOptionsAction = async (slug: string, options: SavedOptions): Promise<ActionResult> => {
  if (!(await hasSession(slug))) return { ok: false, error: SIGNED_OUT };

  try {
    await updateOptions(slug, { sizes: cleanSizes(options?.sizes), colors: cleanColors(options?.colors) });
    return { ok: true, data: undefined };
  } catch (error) {
    console.error("saveOptions", error);
    return { ok: false, error: FAILED };
  }
};
