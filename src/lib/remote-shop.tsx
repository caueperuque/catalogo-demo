"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import type { Product, ProductColor, Store } from "@/data/store";
import {
  removeProductAction,
  saveOptionsAction,
  saveProductAction,
  setSoldOutAction,
  signOut,
  type ActionResult,
} from "@/app/[loja]/actions";
import { mergeOptions, withoutColor, withoutSize, type SavedOptions } from "./options-store";
import { ShopContext, type Saved, type Shop } from "./shop";

type RemoteShopProviderProps = {
  slug: string;
  store: Store;
  products: Product[];
  options: SavedOptions;
  children: ReactNode;
};

const OFFLINE = "Sem conexão com o servidor. Confira a internet e tente de novo.";

/** Chamada ao servidor que nunca estoura: queda de rede vira uma mensagem para o lojista. */
const call = async <T,>(action: Promise<ActionResult<T>>): Promise<ActionResult<T>> => {
  try {
    return await action;
  } catch {
    return { ok: false, error: OFFLINE };
  }
};

const toSaved = <T,>(response: ActionResult<T>): Saved =>
  response.ok ? { ok: true } : { ok: false, error: response.error };

/** Loja de verdade: começa com o que o servidor mandou e grava cada mudança no banco. */
export const RemoteShopProvider = ({
  slug,
  store,
  products: initial,
  options: initialOptions,
  children,
}: RemoteShopProviderProps) => {
  const [products, setProducts] = useState(initial);
  const [options, setOptions] = useState(initialOptions);
  // As listas salvas mudam em sequência (cadastro, depois remoção): o próximo valor parte sempre do último.
  const optionsRef = useRef(initialOptions);

  const changeOptions = useCallback(
    (next: SavedOptions) => {
      optionsRef.current = next;
      setOptions(next);
      // Lista de atalhos: se a gravação falhar, a peça continua salva e a lista se refaz no próximo cadastro.
      void call(saveOptionsAction(slug, next));
    },
    [slug],
  );

  const shop = useMemo<Shop>(
    () => ({
      store,
      base: `/${slug}`,
      demo: false,
      products,
      options,
      saveProduct: async (product) => {
        const response = await call(saveProductAction(slug, product));
        if (response.ok) {
          const saved = response.data;
          setProducts((current) =>
            current.some(({ id }) => id === saved.id)
              ? current.map((item) => (item.id === saved.id ? saved : item))
              : [saved, ...current],
          );
        }
        return toSaved(response);
      },
      removeProduct: async (id) => {
        const response = await call(removeProductAction(slug, id));
        if (response.ok) setProducts((current) => current.filter((product) => product.id !== id));
        return toSaved(response);
      },
      setSoldOut: async (id, soldOut) => {
        const apply = (value: boolean) =>
          setProducts((current) =>
            current.map((product) => (product.id === id ? { ...product, soldOut: value } : product)),
          );
        // A chave muda na hora e volta atrás se o servidor recusar.
        apply(soldOut);
        const response = await call(setSoldOutAction(slug, id, soldOut));
        if (!response.ok) apply(!soldOut);
        return toSaved(response);
      },
      rememberOptions: (sizes: string[], colors: ProductColor[]) => {
        const next = mergeOptions(optionsRef.current, sizes, colors);
        if (next !== optionsRef.current) changeOptions(next);
      },
      forgetSize: (size) => changeOptions(withoutSize(optionsRef.current, size)),
      forgetColor: (name) => changeOptions(withoutColor(optionsRef.current, name)),
      signOut: () => void signOut(slug),
    }),
    [slug, store, products, options, changeOptions],
  );

  return <ShopContext value={shop}>{children}</ShopContext>;
};
