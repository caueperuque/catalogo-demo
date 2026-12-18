"use client";

import { Minus, Plus, X } from "lucide-react";
import { useId, useState, type RefObject } from "react";
import { clearBag, restoreBag, setLineQuantity, type BagLine } from "@/lib/bag-store";
import { formatPrice } from "@/lib/format";
import { useShop, useShopUrl } from "@/lib/shop";
import { buildInquiryMessage, buildWhatsAppUrl, getInquiryTotal, type InquiryLine } from "@/lib/inquiry";
import { useBackdropClose } from "@/lib/use-backdrop-close";
import { ProductMedia } from "./product-media";

type BagSheetProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  lines: InquiryLine[];
  /** Avisado quando a sacola fecha, para a loja acertar o histórico do botão voltar. */
  onClosed: () => void;
};

const fieldClass =
  "mt-2 w-full rounded-xl border border-field bg-page px-4 py-3 text-[17px] placeholder:text-ink-soft focus-visible:border-accent focus-visible:outline-none";

const stepClass =
  "flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-line/50";

export const BagSheet = ({ dialogRef, lines, onClosed }: BagSheetProps) => {
  const formId = useId();
  const { store } = useShop();
  const shopUrl = useShopUrl();
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  // Guarda o que foi esvaziado para permitir desfazer enquanto a sacola estiver vazia.
  const [emptied, setEmptied] = useState<BagLine[] | null>(null);

  const handleClear = () => {
    setEmptied(lines.map(({ productId, color, size, quantity }) => ({ productId, color, size, quantity })));
    clearBag();
  };

  const close = () => dialogRef.current?.close();
  const backdropClose = useBackdropClose(close);
  const inquiryUrl = buildWhatsAppUrl(store, buildInquiryMessage(store, lines, { name, notes }, shopUrl));

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${formId}-title`}
      onClose={onClosed}
      {...backdropClose}
      className="sheet fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-3xl bg-page p-0 text-ink backdrop:bg-black/45 sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[88dvh] sm:max-w-md sm:rounded-3xl"
    >
      <div className="flex max-h-[92dvh] flex-col sm:max-h-[88dvh]">
        <header className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 id={`${formId}-title`} className="text-xl font-semibold tracking-tight">
            Sua sacola
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Fechar sacola"
            className="flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <p className="text-[17px] font-medium">Sua sacola está vazia.</p>
            <p className="mt-1 text-[15px] text-ink-soft">Escolha uma peça, o tamanho e a cor para consultar.</p>
            {emptied && (
              <button
                type="button"
                onClick={() => {
                  restoreBag(emptied);
                  setEmptied(null);
                }}
                className="mx-auto mt-5 flex h-12 cursor-pointer items-center rounded-full border border-field px-6 text-[16px] font-semibold transition-colors hover:bg-surface"
              >
                Desfazer e trazer as peças de volta
              </button>
            )}
          </div>
        ) : (
          <>
            <div data-sheet-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">
              <ul className="divide-y divide-line">
                {lines.map(({ product, color, size, quantity, total }) => {
                  const line = { productId: product.id, color, size };
                  const colorHex = product.colors.find(({ name: colorName }) => colorName === color)?.hex;
                  return (
                    <li key={`${product.id}-${color}-${size}`} className="flex items-center gap-3 py-4">
                      <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-media">
                        <ProductMedia product={product} colorHex={colorHex} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] font-medium">{product.name}</p>
                        <p className="mt-0.5 text-[13px] text-ink-soft">
                          {color} · Tam. {size}
                        </p>
                        <p className="mt-0.5 text-[15px] tabular-nums">{formatPrice(total)}</p>
                      </div>
                      <div className="flex shrink-0 items-center rounded-full bg-surface">
                        <button
                          type="button"
                          onClick={() => setLineQuantity(line, quantity - 1)}
                          aria-label={`Tirar um ${product.name}`}
                          className={stepClass}
                        >
                          <Minus className="size-[18px]" aria-hidden="true" />
                        </button>
                        <span className="min-w-5 text-center text-[15px] font-semibold tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setLineQuantity(line, quantity + 1)}
                          aria-label={`Adicionar mais um ${product.name}`}
                          className={stepClass}
                        >
                          <Plus className="size-[18px]" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <label className="mt-2 block text-[15px] font-medium">
                Seu nome
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Como podemos te chamar"
                  autoComplete="given-name"
                  className={fieldClass}
                />
              </label>

              <label className="mt-4 block text-[15px] font-medium">
                Observações
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Retirada na loja, entrega, presente"
                  rows={2}
                  className={`${fieldClass} resize-none`}
                />
              </label>

              <p className="mt-5 text-center text-[13px] text-ink-soft">
                A mensagem abre pronta no WhatsApp da loja, que confirma a disponibilidade e combina o pagamento.
              </p>

              <button
                type="button"
                onClick={handleClear}
                className="mx-auto mt-2 flex h-11 cursor-pointer items-center px-4 text-[15px] font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
              >
                Esvaziar sacola
              </button>
            </div>

            {/* Fora da área rolável: total e botão de consultar sempre à vista, também com o teclado aberto. */}
            <div className="border-t border-line px-5 pt-3 pb-4">
              <div className="flex items-baseline justify-between">
                <span className="text-[17px] font-medium">Total estimado</span>
                <span className="text-xl font-semibold tracking-tight tabular-nums">
                  {formatPrice(getInquiryTotal(lines))}
                </span>
              </div>

              <a
                href={inquiryUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex h-14 items-center justify-center rounded-full bg-accent px-6 text-center text-[17px] font-semibold text-accent-ink transition-opacity hover:opacity-90"
              >
                Consultar pelo WhatsApp
              </a>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
};
