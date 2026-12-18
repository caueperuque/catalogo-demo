"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/data/store";
import { useBag } from "@/lib/bag-store";
import { openWithHistory, releaseHistory } from "@/lib/dialog-history";
import { formatPrice, normalize, pluralize } from "@/lib/format";
import { sortSizes } from "@/lib/options-store";
import { useShop } from "@/lib/shop";
import { buildWhatsAppUrl, getInquiryCount, getInquiryLines, getInquiryTotal } from "@/lib/inquiry";
import { useBackdropClose } from "@/lib/use-backdrop-close";
import { BagSheet } from "./bag-sheet";
import { Hero } from "./hero";
import { ProductCard } from "./product-card";
import { ProductSheet } from "./product-sheet";
import { SizeFilter } from "./size-filter";
import { SiteHeader } from "./site-header";

const ALL = "todas";
const PRODUCT_DIALOG = "peca";
const BAG_DIALOG = "sacola";

// Altura do cabeçalho fixo mais um respiro: onde a busca para ao ganhar foco no celular.
const SEARCH_TOP_GAP = 64;

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  className: string;
};

const SearchField = ({ value, onChange, className }: SearchFieldProps) => (
  <label className={`relative ${className}`}>
    <span className="sr-only">Buscar peça</span>
    <Search
      className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-ink-soft"
      aria-hidden="true"
    />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Buscar peça"
      enterKeyHint="search"
      // No celular: sobe a busca para junto do cabeçalho, para sobrar espaço para o resultado
      // acima do teclado, e "buscar" no teclado o recolhe.
      onFocus={(event) => {
        const field = event.currentTarget;
        if (!window.matchMedia("(pointer: coarse)").matches) return;
        window.setTimeout(() => {
          const top = window.scrollY + field.getBoundingClientRect().top - SEARCH_TOP_GAP;
          window.scrollTo({ top, behavior: "smooth" });
        }, 300);
      }}
      onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
      className="h-11 w-full rounded-full border border-field bg-surface pr-5 pl-11 text-[16px] placeholder:text-ink-soft focus-visible:outline-2 focus-visible:outline-accent"
    />
  </label>
);

export const Storefront = () => {
  const { store, products, options: savedOptions } = useShop();
  const bag = useBag();
  const [categoryId, setCategoryId] = useState(ALL);
  const [query, setQuery] = useState("");
  const [size, setSize] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);
  const productDialogRef = useRef<HTMLDialogElement>(null);
  const bagDialogRef = useRef<HTMLDialogElement>(null);
  // Verdadeiro enquanto a peça é trocada pela sacola: a entrada do histórico passa de uma para a outra.
  const switchingRef = useRef(false);

  const lines = getInquiryLines(bag, products);
  const count = getInquiryCount(lines);

  // Só mostra na barra as categorias que têm peça cadastrada.
  const categories = useMemo(
    () => store.categories.filter(({ id }) => products.some((product) => product.categoryId === id)),
    [store, products],
  );

  // Tamanhos que existem na categoria aberta, na ordem em que a loja os cadastrou.
  const sizes = useMemo(() => {
    const inCategory = products.filter((product) => categoryId === ALL || product.categoryId === categoryId);
    const found = [...new Set(inCategory.flatMap((product) => product.sizes))];
    return sortSizes(found, savedOptions.sizes);
  }, [products, categoryId, savedOptions.sizes]);

  const visible = useMemo(() => {
    const term = normalize(query.trim());
    return products.filter(
      (product) =>
        (categoryId === ALL || product.categoryId === categoryId) &&
        (size === "" || product.sizes.includes(size)) &&
        (term === "" || normalize(`${product.name} ${product.description}`).includes(term)),
    );
  }, [products, categoryId, size, query]);

  // Botão voltar do celular fecha a janela aberta em vez de sair do site.
  useEffect(() => {
    const closeOpenDialogs = () => {
      productDialogRef.current?.close();
      bagDialogRef.current?.close();
    };
    window.addEventListener("popstate", closeOpenDialogs);
    return () => window.removeEventListener("popstate", closeOpenDialogs);
  }, []);

  const openProduct = (product: Product) => {
    setSelected(product);
    openWithHistory(productDialogRef.current, PRODUCT_DIALOG);
  };

  // Link de uma peça (?p=14), como o que vai na consulta do WhatsApp: abre a loja já com ela na tela.
  const openedFromLinkRef = useRef(false);
  useEffect(() => {
    if (openedFromLinkRef.current) return;
    const code = Number(new URLSearchParams(window.location.search).get("p"));
    const linked = code ? products.find((product) => product.code === code) : undefined;
    if (!linked) return;

    openedFromLinkRef.current = true;
    const frame = requestAnimationFrame(() => {
      setSelected(linked);
      openWithHistory(productDialogRef.current, PRODUCT_DIALOG);
    });
    return () => cancelAnimationFrame(frame);
  }, [products]);

  const closeProduct = () => productDialogRef.current?.close();
  const productBackdropClose = useBackdropClose(closeProduct);

  const openBag = () => {
    if (productDialogRef.current?.open) {
      switchingRef.current = true;
      closeProduct();
    }
    openWithHistory(bagDialogRef.current, BAG_DIALOG);
  };

  const handleProductClosed = () => {
    setSelected(null);
    if (switchingRef.current) switchingRef.current = false;
    else releaseHistory(PRODUCT_DIALOG);
  };

  return (
    <>
      <SiteHeader bagCount={count} onOpenBag={openBag} />

      <main>
        <Hero />

        {/* No celular a busca fica fora da barra fixa, para a barra ocupar menos da tela. */}
        <SearchField value={query} onChange={setQuery} className="mx-5 mt-4 block md:hidden" />

        <div className="bar sticky top-13 z-20 mt-2 border-b border-line/60 md:mt-6">
          <div className="mx-auto flex max-w-6xl items-center px-3 py-2">
            <ul className="no-scrollbar flex min-w-0 flex-1 gap-1 overflow-x-auto md:flex-none" aria-label="Categorias">
              {[{ id: ALL, name: "Tudo" }, ...categories].map(({ id, name }) => (
                <li key={id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setCategoryId(id)}
                    aria-pressed={categoryId === id}
                    className={`flex h-11 cursor-pointer items-center rounded-full px-4 text-[15px] font-medium transition-colors ${
                      categoryId === id ? "bg-ink text-page" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
            {/* Sempre à vista na barra: é por tamanho que o cliente de loja de roupa procura. */}
            <div className="ml-2 flex shrink-0 items-center gap-2 border-l border-line pl-2 md:ml-auto md:border-0 md:pl-0">
              <SizeFilter sizes={sizes} value={size} onChange={setSize} />
              <SearchField value={query} onChange={setQuery} className="mr-2 hidden w-64 shrink-0 md:block" />
            </div>
          </div>
        </div>

        <section
          aria-labelledby="titulo-pecas"
          className={`mx-auto max-w-6xl px-5 pt-6 md:pt-8 ${count > 0 ? "pb-32" : "pb-16"}`}
        >
          <h2 id="titulo-pecas" className="sr-only">
            Peças
          </h2>
          <p className="sr-only" role="status">
            {pluralize(visible.length, "peça encontrada", "peças encontradas")}
          </p>

          {products.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-[17px] font-medium">Ainda não há peças por aqui.</p>
              <p className="mt-1 text-[15px] text-ink-soft">Fale com a loja para saber das novidades.</p>
              <a
                href={buildWhatsAppUrl(store, `Olá! Vi o catálogo da ${store.name} e queria saber das novidades.`)}
                target="_blank"
                rel="noreferrer"
                className="mx-auto mt-5 inline-flex h-12 items-center rounded-full bg-accent px-6 text-[16px] font-semibold text-accent-ink transition-opacity hover:opacity-90"
              >
                Chamar no WhatsApp
              </a>
            </div>
          ) : visible.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-[17px] text-ink-soft">
                {size
                  ? `Nenhuma peça no tamanho ${size} por aqui. Veja os outros tamanhos ou outra categoria.`
                  : "Nenhuma peça encontrada. Tente outra categoria ou outro nome."}
              </p>
              {size && (
                <button
                  type="button"
                  onClick={() => setSize("")}
                  className="mx-auto mt-5 flex h-12 cursor-pointer items-center rounded-full border border-field px-6 text-[16px] font-semibold transition-colors hover:bg-surface"
                >
                  Ver todos os tamanhos
                </button>
              )}
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} onOpen={openProduct} />
              ))}
            </ul>
          )}
        </section>
      </main>

      {count > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={openBag}
            className="pointer-events-auto mx-auto flex h-14 w-full max-w-md cursor-pointer items-center justify-between rounded-full bg-accent px-6 text-[17px] font-semibold text-accent-ink shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-transform active:scale-[0.99]"
          >
            <span>Ver sacola · {pluralize(count, "peça", "peças")}</span>
            <span className="tabular-nums">{formatPrice(getInquiryTotal(lines))}</span>
          </button>
        </div>
      )}

      <dialog
        ref={productDialogRef}
        aria-label={selected?.name ?? "Peça"}
        onClose={handleProductClosed}
        {...productBackdropClose}
        className="sheet fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-page p-0 text-ink backdrop:bg-black/45 sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[88dvh] sm:max-w-3xl sm:rounded-3xl"
      >
        {selected && (
          <ProductSheet
            key={selected.id}
            product={selected}
            initialSize={size}
            onClose={closeProduct}
            onOpenBag={openBag}
          />
        )}
      </dialog>

      <BagSheet dialogRef={bagDialogRef} lines={lines} onClosed={() => releaseHistory(BAG_DIALOG)} />
    </>
  );
};
