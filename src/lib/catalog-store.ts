import { useSyncExternalStore } from "react";
import { seedProducts, type Product } from "@/data/store";

/**
 * Catálogo da demonstração: começa com os produtos de exemplo e guarda no navegador
 * o que for alterado pelo painel. Em uma loja de verdade, este arquivo é o único que
 * muda para ler e gravar em um banco de dados; as telas continuam as mesmas.
 */

const STORAGE_KEY = "catalogo:produtos";

let products: Product[] = seedProducts;
let loaded = false;
const listeners = new Set<() => void>();

const isProduct = (value: unknown): value is Product => {
  if (typeof value !== "object" || value === null) return false;
  const product = value as Record<string, unknown>;
  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    typeof product.price === "number" &&
    typeof product.categoryId === "string" &&
    Array.isArray(product.sizes) &&
    Array.isArray(product.colors)
  );
};

const load = (): Product[] => {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!Array.isArray(saved) || !saved.every(isProduct)) return seedProducts;
    // Catálogos salvos antes de existir o código: as peças de exemplo recebem o delas e as demais, o próximo número.
    let last = Math.max(seedProducts.length, ...saved.map((product) => product.code ?? 0));
    return saved.map((product) => ({
      ...product,
      code: product.code ?? seedProducts.find(({ id }) => id === product.id)?.code ?? ++last,
    }));
  } catch {
    // Navegação privada ou armazenamento bloqueado: vale o catálogo de exemplo.
    return seedProducts;
  }
};

const getSnapshot = () => {
  if (!loaded) {
    loaded = true;
    products = load();
  }
  return products;
};

const getServerSnapshot = () => seedProducts;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Devolve false quando o navegador recusa gravar (em geral, fotos demais para o espaço disponível). */
const commit = (next: Product[]) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  products = next;
  listeners.forEach((listener) => listener());
  return true;
};

export const saveProduct = (product: Product) => {
  const current = getSnapshot();
  const existing = current.find(({ id }) => id === product.id);
  // Peça nova (ou salva antes de existir o código) recebe o próximo número da loja.
  const code = existing?.code ?? product.code ?? Math.max(0, ...current.map((item) => item.code ?? 0)) + 1;
  const next = { ...product, code };
  return commit(existing ? current.map((item) => (item.id === next.id ? next : item)) : [next, ...current]);
};

export const removeProduct = (id: string) => commit(getSnapshot().filter((product) => product.id !== id));

export const setSoldOut = (id: string, soldOut: boolean) =>
  commit(getSnapshot().map((product) => (product.id === id ? { ...product, soldOut } : product)));

export const resetCatalog = () => {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Sem armazenamento não há o que limpar.
  }
  products = seedProducts;
  listeners.forEach((listener) => listener());
};

export const useProducts = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
