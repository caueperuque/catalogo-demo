"use client";

import { ArrowUpRight, Check, CircleAlert, LogOut, Pencil, Plus, RotateCcw, Search, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import type { Product } from "@/data/store";
import { useShop } from "@/lib/shop";
import { formatPrice, normalize, pluralize } from "@/lib/format";
import { ProductMedia } from "../product-media";
import { ThemeToggle } from "../theme-toggle";
import { Select } from "../ui/select";
import { Switch } from "../ui/switch";
import { ProductForm } from "./product-form";

/** O formulário aberto: uma peça em edição ou um cadastro novo (o número só renova o formulário). */
type FormTarget = { product?: Product; session: number };

const ALL = "todas";
const NOTICE_MS = 4000;

export const Painel = () => {
  const { store, base, demo, products, removeProduct, setSoldOut, reset, signOut } = useShop();
  const categoryOptions = useMemo(
    () => [
      { value: ALL, label: "Todas as categorias" },
      ...store.categories.map(({ id, name }) => ({ value: id, label: name })),
    ],
    [store],
  );
  const categoryName = (id: string) => store.categories.find((category) => category.id === id)?.name ?? "Sem categoria";
  const [failed, setFailed] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [target, setTarget] = useState<FormTarget | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState(ALL);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dirtyRef = useRef(false);
  const noticeTimer = useRef<number | undefined>(undefined);

  const visible = useMemo(() => {
    const term = normalize(query.trim());
    return products.filter(
      (product) =>
        (categoryId === ALL || product.categoryId === categoryId) &&
        (term === "" || normalize(product.name).includes(term)),
    );
  }, [products, query, categoryId]);

  /** Confirmação curta no rodapé; some sozinha e é lida por leitores de tela. */
  const showNotice = (message: string, isError = false) => {
    window.clearTimeout(noticeTimer.current);
    setFailed(isError);
    setNotice(message);
    noticeTimer.current = window.setTimeout(() => setNotice(""), NOTICE_MS);
  };

  const handleDirtyChange = useCallback((dirty: boolean) => {
    dirtyRef.current = dirty;
  }, []);

  const openForm = (product?: Product) => {
    dirtyRef.current = false;
    setConfirmingDiscard(false);
    setTarget((current) => ({ product, session: (current?.session ?? 0) + 1 }));
    dialogRef.current?.showModal();
  };

  const closeForm = () => dialogRef.current?.close();

  /** Fechar sem salvar: com algo preenchido, pergunta antes de descartar. */
  const requestClose = () => {
    if (dirtyRef.current) setConfirmingDiscard(true);
    else closeForm();
  };

  return (
    <>
      <header className="bar sticky top-0 z-30 border-b border-line/60">
        <div className="mx-auto flex h-13 max-w-4xl items-center justify-between gap-3 px-5">
          <p className="min-w-0 truncate text-[17px] font-semibold tracking-tight">
            {store.name} <span className="font-normal text-ink-soft">· Painel</span>
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <ThemeToggle />
            <Link
              href={base || "/"}
              className="flex h-11 items-center gap-1 rounded-full px-3 text-[15px] font-medium whitespace-nowrap transition-colors hover:bg-surface"
            >
              Ver loja
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 pt-8 pb-28">
        {demo && (
          <p className="rounded-2xl bg-surface px-5 py-4 text-[15px] leading-relaxed text-ink-soft">
            <strong className="font-semibold text-ink">Painel de demonstração.</strong> O que você cadastrar aqui
            aparece na loja, mas fica salvo só neste navegador. Na loja de verdade, o painel tem login e as peças ficam
            salvas para todos os clientes.
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display text-[32px] sm:text-[40px]">Peças</h1>
            <p className="mt-1 text-[15px] text-ink-soft">
              {pluralize(products.length, "peça cadastrada", "peças cadastradas")}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openForm()}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-accent px-5 text-[15px] font-semibold text-accent-ink transition-opacity hover:opacity-90"
          >
            <Plus className="size-[18px]" aria-hidden="true" />
            Nova peça
          </button>
        </div>

        {products.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_16rem]">
            <label className="relative block">
              <span className="sr-only">Buscar peça pelo nome</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar peça pelo nome"
                className="h-12.5 w-full rounded-xl border border-field bg-page pr-4 pl-11 text-[16px] placeholder:text-ink-soft focus-visible:border-accent focus-visible:outline-none"
              />
            </label>
            <div>
              <span id="filtro-categoria" className="sr-only">
                Filtrar por categoria
              </span>
              <Select
                labelledBy="filtro-categoria"
                value={categoryId}
                onChange={setCategoryId}
                options={categoryOptions}
                searchable={false}
                className=""
              />
            </div>
          </div>
        )}

        {products.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-field px-5 py-14 text-center text-[17px] text-ink-soft">
            Nenhuma peça cadastrada. Comece pela primeira em “Nova peça”.
          </p>
        ) : visible.length === 0 ? (
          <p className="mt-6 border-y border-line py-12 text-center text-[17px] text-ink-soft">
            Nenhuma peça com esse nome nessa categoria.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {visible.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-media">
                  <ProductMedia product={product} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[17px] leading-snug font-medium">{product.name}</p>
                  <p className="mt-0.5 text-[15px] text-ink-soft">
                    {product.code && <span className="tabular-nums">Cód. {product.code} · </span>}
                    {categoryName(product.categoryId)} ·{" "}
                    <span className="tabular-nums">{formatPrice(product.price)}</span>
                  </p>
                </div>

                <div className="flex w-full items-center justify-between gap-2 sm:w-auto">
                  <Switch
                    checked={product.soldOut ?? false}
                    onChange={async (soldOut) => {
                      const saved = await setSoldOut(product.id, soldOut);
                      if (!saved.ok) showNotice(saved.error, true);
                      else
                        showNotice(
                          soldOut
                            ? `${product.name} marcada como esgotada.`
                            : `${product.name} voltou a ficar disponível.`,
                        );
                    }}
                    label="Esgotado"
                  />

                  {confirmingId === product.id ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={removingId === product.id}
                        onClick={async () => {
                          setRemovingId(product.id);
                          const saved = await removeProduct(product.id);
                          setRemovingId(null);
                          setConfirmingId(null);
                          if (saved.ok) showNotice("Peça excluída.");
                          else showNotice(saved.error, true);
                        }}
                        className="h-11 cursor-pointer rounded-full bg-red-600 px-4 text-[15px] font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-60"
                      >
                        {removingId === product.id ? "Excluindo…" : "Excluir peça"}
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

        {/* Sair fica no fim da página, com nome por extenso: longe do "Ver loja", para não ser tocado sem querer. */}
        {signOut && (
          <button
            type="button"
            onClick={signOut}
            className="mt-10 flex h-11 cursor-pointer items-center gap-2 rounded-full border border-field px-4 text-[15px] font-medium transition-colors hover:bg-surface"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sair do painel
          </button>
        )}

        {/* Só existe na demonstração; fica no fim da página e pede confirmação, porque apaga tudo. */}
        {reset && (
          <div className="mt-10 rounded-2xl border border-line px-5 py-4">
            <p className="text-[15px] font-medium">Voltar ao catálogo de exemplo</p>
            <p className="mt-1 text-[15px] text-ink-soft">
              Apaga as peças que você cadastrou ou alterou e traz de volta as 12 peças de exemplo.
            </p>
            {confirmingReset ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    setConfirmingReset(false);
                    showNotice("Catálogo de exemplo restaurado.");
                  }}
                  className="h-11 cursor-pointer rounded-full bg-red-600 px-4 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Apagar e restaurar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="h-11 cursor-pointer rounded-full px-4 text-[15px] font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="mt-3 flex h-11 cursor-pointer items-center gap-2 rounded-full border border-field px-4 text-[15px] font-medium transition-colors hover:bg-surface"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Restaurar exemplo
              </button>
            )}
          </div>
        )}
      </main>

      <div
        role={failed ? "alert" : "status"}
        className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-opacity ${notice ? "opacity-100" : "opacity-0"}`}
      >
        {notice && (
          <p className="flex items-center gap-2 rounded-3xl bg-ink px-5 py-3 text-[15px] font-medium text-page shadow-[0_8px_30px_rgba(0,0,0,0.25)]">
            {failed ? (
              <CircleAlert className="size-[18px] shrink-0" aria-hidden="true" />
            ) : (
              <Check className="size-[18px] shrink-0" aria-hidden="true" />
            )}
            {notice}
          </p>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="form-title"
        onClose={() => setTarget(null)}
        // Esc passa pela mesma pergunta do X em vez de fechar direto e perder o que foi preenchido.
        onKeyDown={(event) => {
          if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            requestClose();
          }
        }}
        // Esc com o foco fora dos campos não passa pelo onKeyDown: chega como pedido de cancelamento.
        onCancel={(event) => {
          event.preventDefault();
          requestClose();
        }}
        className="sheet fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[94dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-page p-0 text-ink backdrop:bg-black/45 sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[90dvh] sm:max-w-xl sm:rounded-3xl"
      >
        <div className="flex max-h-[94dvh] flex-col sm:max-h-[90dvh]">
          <header className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 id="form-title" className="text-xl font-semibold tracking-tight">
              {target?.product ? "Editar peça" : "Nova peça"}
            </h2>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Fechar"
              className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>

          {confirmingDiscard && (
            <div
              role="alertdialog"
              aria-labelledby="descartar-titulo"
              className="border-b border-line bg-surface px-5 py-4"
            >
              <p id="descartar-titulo" className="text-[15px] font-medium">
                Sair sem salvar? O que você preencheu será perdido.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmingDiscard(false)}
                  className="h-11 cursor-pointer rounded-full bg-accent px-4 text-[15px] font-semibold text-accent-ink transition-opacity hover:opacity-90"
                >
                  Continuar preenchendo
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="h-11 cursor-pointer rounded-full border border-field px-4 text-[15px] font-medium transition-colors hover:bg-page"
                >
                  Sair sem salvar
                </button>
              </div>
            </div>
          )}

          <div data-sheet-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">
            {target && (
              <ProductForm
                key={target.session}
                product={target.product}
                onDirtyChange={handleDirtyChange}
                onCancel={requestClose}
                onSaved={(message) => {
                  closeForm();
                  showNotice(message);
                }}
              />
            )}
          </div>
        </div>
      </dialog>
    </>
  );
};
