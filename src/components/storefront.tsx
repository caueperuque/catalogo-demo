"use client";

import { Search } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { store, type Product } from "@/data/store";
import { useBag } from "@/lib/bag-store";
import { useProducts } from "@/lib/catalog-store";
import { formatPrice, normalize, pluralize } from "@/lib/format";
import { getInquiryCount, getInquiryLines, getInquiryTotal } from "@/lib/inquiry";
import { BagSheet } from "./bag-sheet";
import { Hero } from "./hero";
import { ProductCard } from "./product-card";
import { ProductSheet } from "./product-sheet";
import { SiteHeader } from "./site-header";

const ALL = "todas";

export const Storefront = () => {
  const products = useProducts();
  const bag = useBag();
  const [categoryId, setCategoryId] = useState(ALL);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);
  const productDialogRef = useRef<HTMLDialogElement>(null);
  const bagDialogRef = useRef<HTMLDialogElement>(null);

  const lines = getInquiryLines(bag, products);
  const count = getInquiryCount(lines);

  // Só mostra na barra as categorias que têm peça cadastrada.
  const categories = useMemo(
    () => store.categories.filter(({ id }) => products.some((product) => product.categoryId === id)),
    [products],
  );

  const visible = useMemo(() => {
    const term = normalize(query.trim());
    return products.filter(
      (product) =>
        (categoryId === ALL || product.categoryId === categoryId) &&
        (term === "" || normalize(`${product.name} ${product.description}`).includes(term)),
    );
  }, [products, categoryId, query]);

  const openProduct = (product: Product) => {
    setSelected(product);
    productDialogRef.current?.showModal();
  };

  const closeProduct = () => productDialogRef.current?.close();

  const openBag = () => {
    closeProduct();
    bagDialogRef.current?.showModal();
  };

  return (
    <>
      <SiteHeader bagCount={count} onOpenBag={openBag} />

      <main>
        <Hero />

        <div className="bar sticky top-13 z-20 mt-6 border-b border-line/60">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-3 py-2 md:flex-row md:items-center">
            <ul className="no-scrollbar flex gap-1 overflow-x-auto" aria-label="Categorias">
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

            <label className="relative mx-2 block md:mr-2 md:ml-auto md:w-64">
              <span className="sr-only">Buscar peça</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar peça"
                className="h-11 w-full rounded-full bg-surface pr-5 pl-11 text-[16px] placeholder:text-ink-soft focus-visible:outline-2 focus-visible:outline-accent"
              />
            </label>
          </div>
        </div>

        <section aria-label="Peças" className={`mx-auto max-w-6xl px-5 pt-8 ${count > 0 ? "pb-32" : "pb-16"}`}>
          {visible.length === 0 ? (
            <p className="py-16 text-center text-[17px] text-ink-soft">
              {products.length === 0
                ? "Nenhuma peça cadastrada ainda."
                : "Nenhuma peça encontrada. Tente outra categoria ou outro nome."}
            </p>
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
        onClose={() => setSelected(null)}
        // Clique no fundo escuro (o próprio <dialog>, fora do painel) fecha a peça.
        onClick={(event) => event.target === event.currentTarget && closeProduct()}
        className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-page p-0 text-ink backdrop:bg-black/45 sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[88dvh] sm:max-w-3xl sm:rounded-3xl"
      >
        {selected && <ProductSheet key={selected.id} product={selected} onClose={closeProduct} />}
      </dialog>

      <BagSheet dialogRef={bagDialogRef} lines={lines} />
    </>
  );
};
