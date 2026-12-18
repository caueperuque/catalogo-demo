"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { store as demoStore, type Product, type ProductColor, type Store } from "@/data/store";
import { removeProduct, resetCatalog, saveProduct, setSoldOut, useProducts } from "./catalog-store";
import {
  forgetColor,
  forgetSize,
  rememberOptions,
  resetOptions,
  useSavedOptions,
  type SavedOptions,
} from "./options-store";

/** Resultado de uma gravação: deu certo ou a mensagem que o lojista deve ler. */
export type Saved = { ok: true } | { ok: false; error: string };

export type Shop = {
  store: Store;
  /** Prefixo dos endereços da loja: vazio na demonstração, "/nome-da-loja" nas lojas de verdade. */
  base: string;
  /** Verdadeiro na loja de exemplo, que salva só no navegador. */
  demo: boolean;
  products: Product[];
  options: SavedOptions;
  saveProduct: (product: Product) => Promise<Saved>;
  removeProduct: (id: string) => Promise<Saved>;
  setSoldOut: (id: string, soldOut: boolean) => Promise<Saved>;
  rememberOptions: (sizes: string[], colors: ProductColor[]) => void;
  forgetSize: (size: string) => void;
  forgetColor: (name: string) => void;
  /** Só na demonstração: volta ao catálogo de exemplo. */
  reset?: () => void;
  /** Só nas lojas de verdade: sai do painel. */
  signOut?: () => void;
};

export const ShopContext = createContext<Shop | null>(null);

export const useShop = () => {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop precisa estar dentro de um provedor de loja.");
  return shop;
};

const noop = () => () => {};

/** Endereço completo da loja (com o domínio), para montar o link de cada peça. Vazio no servidor. */
export const useShopUrl = () => {
  const { base } = useShop();
  const origin = useSyncExternalStore(
    noop,
    () => window.location.origin,
    () => "",
  );
  return origin ? `${origin}${base || "/"}` : "";
};

const NO_SPACE =
  "Não deu para salvar: o navegador ficou sem espaço para fotos nesta demonstração. Remova a foto de alguma peça e tente de novo.";
const result = (stored: boolean): Saved => (stored ? { ok: true } : { ok: false, error: NO_SPACE });

/** Loja de exemplo: lê e grava no navegador de quem está vendo. */
export const DemoShopProvider = ({ children }: { children: ReactNode }) => {
  const products = useProducts();
  const options = useSavedOptions();

  const shop = useMemo<Shop>(
    () => ({
      store: demoStore,
      base: "",
      demo: true,
      products,
      options,
      saveProduct: async (product) => result(saveProduct(product)),
      removeProduct: async (id) => result(removeProduct(id)),
      setSoldOut: async (id, soldOut) => result(setSoldOut(id, soldOut)),
      rememberOptions,
      forgetSize,
      forgetColor,
      reset: () => {
        resetCatalog();
        resetOptions();
      },
    }),
    [products, options],
  );

  return <ShopContext value={shop}>{children}</ShopContext>;
};
