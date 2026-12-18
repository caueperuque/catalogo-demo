import { useSyncExternalStore } from "react";
import { seedProducts, store, type ProductColor } from "@/data/store";

/**
 * Tamanhos e cores que a loja já usou, para o lojista não digitar de novo a cada peça.
 * Começa com os da loja de exemplo e cresce a cada cadastro. Como o catálogo, fica no
 * navegador na demonstração e passa para o banco de dados em uma loja de verdade.
 */

export type SavedOptions = { sizes: string[]; colors: ProductColor[] };

const STORAGE_KEY = "catalogo:opcoes";

const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

const uniqueColors = (colors: ProductColor[]) =>
  colors.filter((color, index) => colors.findIndex((other) => sameText(other.name, color.name)) === index);

const uniqueSizes = (sizes: string[]) =>
  sizes.filter((size, index) => sizes.findIndex((other) => sameText(other, size)) === index);

const SEED: SavedOptions = {
  sizes: store.sizeOptions,
  colors: uniqueColors(seedProducts.flatMap((product) => product.colors)),
};

let options: SavedOptions = SEED;
let loaded = false;
const listeners = new Set<() => void>();

const isColor = (value: unknown): value is ProductColor =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as ProductColor).name === "string" &&
  typeof (value as ProductColor).hex === "string";

const load = (): SavedOptions => {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (typeof saved !== "object" || saved === null) return SEED;

    const { sizes, colors } = saved as Record<string, unknown>;
    if (!Array.isArray(sizes) || !Array.isArray(colors)) return SEED;
    return { sizes: sizes.filter((size) => typeof size === "string"), colors: colors.filter(isColor) };
  } catch {
    return SEED;
  }
};

const getSnapshot = () => {
  if (!loaded) {
    loaded = true;
    options = load();
  }
  return options;
};

const getServerSnapshot = () => SEED;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const commit = (next: SavedOptions) => {
  options = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Sem armazenamento, as opções novas valem só até fechar a página.
  }
  listeners.forEach((listener) => listener());
};

/** Junta tamanhos e cores novos à lista; devolve a mesma lista quando não há nada novo. */
export const mergeOptions = (current: SavedOptions, sizes: string[], colors: ProductColor[]): SavedOptions => {
  const next = {
    sizes: uniqueSizes([...current.sizes, ...sizes]),
    colors: uniqueColors([...current.colors, ...colors]),
  };
  return next.sizes.length === current.sizes.length && next.colors.length === current.colors.length ? current : next;
};

export const withoutSize = (current: SavedOptions, size: string): SavedOptions => ({
  ...current,
  sizes: current.sizes.filter((saved) => !sameText(saved, size)),
});

export const withoutColor = (current: SavedOptions, name: string): SavedOptions => ({
  ...current,
  colors: current.colors.filter((saved) => !sameText(saved.name, name)),
});

/** Guarda os tamanhos e as cores de uma peça recém-salva que ainda não estavam na lista. */
export const rememberOptions = (sizes: string[], colors: ProductColor[]) => {
  const current = getSnapshot();
  const next = mergeOptions(current, sizes, colors);
  if (next !== current) commit(next);
};

export const forgetSize = (size: string) => commit(withoutSize(getSnapshot(), size));

export const forgetColor = (name: string) => commit(withoutColor(getSnapshot(), name));

export const resetOptions = () => {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sem armazenamento não há o que limpar.
  }
  options = SEED;
  listeners.forEach((listener) => listener());
};

/** Ordena tamanhos na ordem da lista salva; os que não estão nela vão para o fim. */
export const sortSizes = (sizes: string[], order: string[]) => {
  const position = (size: string) => {
    const index = order.findIndex((saved) => sameText(saved, size));
    return index === -1 ? order.length : index;
  };
  return [...sizes].sort((a, b) => position(a) - position(b));
};

export const isSameOption = sameText;

export const useSavedOptions = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
