"use client";

import { ArrowUpRight, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { store, type Product } from "@/data/store";
import { removeProduct, resetCatalog, setSoldOut, useProducts } from "@/lib/catalog-store";
import { formatPrice, pluralize } from "@/lib/format";
import { ProductMedia } from "../product-media";
import { ThemeToggle } from "../theme-toggle";
import { ProductForm } from "./product-form";

/** O formulário aberto: uma peça em edição ou um cadastro novo (o número só renova o formulário). */
type FormTarget = { product?: Product; session: number };

const categoryName = (id: string) => store.categories.find((category) => category.id === id)?.name ?? "Sem categoria";

export const Painel = () => {
  const products = useProducts();
  const [target, setTarget] = useState<FormTarget | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const openForm = (product?: Product) => {
    setTarget((current) => ({ product, session: (current?.session ?? 0) + 1 }));
    dialogRef.current?.showModal();
  };

  const closeForm = () => dialogRef.current?.close();

  return (
    <>
      <header className="bar sticky top-0 z-30 border-b border-line/60">
        <div className="mx-auto flex h-13 max-w-4xl items-center justify-between px-5">
          <p className="text-[17px] font-semibold tracking-tight">
            {store.name} <span className="font-normal text-ink-soft">· Painel</span>
          </p>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Link
              href="/"
              className="flex h-11 items-center gap-1 rounded-full px-3 text-[15px] font-medium transition-colors hover:bg-surface"
            >
              Ver loja
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pt-8 pb-20">
        <p className="rounded-2xl bg-surface px-5 py-4 text-[15px] leading-relaxed text-ink-soft">
          <strong className="font-semibold text-ink">Painel de demonstração.</strong> O que você cadastrar aqui aparece
          na loja, mas fica salvo só neste navegador. Na loja de verdade, o painel tem login e as peças ficam salvas para
          todos os clientes.
        </p>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display text-[32px] sm:text-[40px]">Peças</h1>
            <p className="mt-1 text-[15px] text-ink-soft">{pluralize(products.length, "peça cadastrada", "peças cadastradas")}</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetCatalog}
              className="flex h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-[15px] font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Restaurar exemplo
            </button>
            <button
              type="button"
              onClick={() => openForm()}
              className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-accent px-5 text-[15px] font-semibold text-accent-ink transition-opacity hover:opacity-90"
            >
              <Plus className="size-[18px]" aria-hidden="true" />
              Nova peça
            </button>
          </div>
        </div>

        {products.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-line px-5 py-14 text-center text-[17px] text-ink-soft">
            Nenhuma peça cadastrada. Comece pela primeira em “Nova peça”.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {products.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-surface">
                  <ProductMedia product={product} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[17px] font-medium">{product.name}</p>
                  <p className="mt-0.5 text-[15px] text-ink-soft">
                    {categoryName(product.categoryId)} · <span className="tabular-nums">{formatPrice(product.price)}</span>
                  </p>
                </div>

                <div className="flex w-full items-center justify-between gap-1 sm:w-auto">
                  <label className="flex h-11 cursor-pointer items-center gap-2.5 pr-2 text-[15px] font-medium">
                    <input
                      type="checkbox"
                      checked={product.soldOut ?? false}
                      onChange={(event) => setSoldOut(product.id, event.target.checked)}
                      className="size-5 cursor-pointer accent-(--accent)"
                    />
                    Esgotado
                  </label>

                  {confirmingId === product.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          removeProduct(product.id);
                          setConfirmingId(null);
                        }}
                        className="h-11 cursor-pointer rounded-full bg-red-600 px-4 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
                      >
                        Excluir peça
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(null)}
                        className="h-11 cursor-pointer rounded-full px-3 text-[15px] font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => openForm(product)}
                        aria-label={`Editar ${product.name}`}
                        className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                      >
                        <Pencil className="size-[18px]" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(product.id)}
                        aria-label={`Excluir ${product.name}`}
                        className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                      >
                        <Trash2 className="size-[18px]" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>

      <dialog
        ref={dialogRef}
        aria-labelledby="form-title"
        onClose={() => setTarget(null)}
        className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[94dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-page p-0 text-ink backdrop:bg-black/45 sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[90dvh] sm:max-w-xl sm:rounded-3xl"
      >
        <div className="flex max-h-[94dvh] flex-col sm:max-h-[90dvh]">
          <header className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 id="form-title" className="text-xl font-semibold tracking-tight">
              {target?.product ? "Editar peça" : "Nova peça"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Fechar"
              className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>
          <div className="overflow-y-auto overscroll-contain p-5">
            {target && <ProductForm key={target.session} product={target.product} onDone={closeForm} />}
          </div>
        </div>
      </dialog>
    </>
  );
};
