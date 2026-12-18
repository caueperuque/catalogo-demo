"use client";

import { Check, Minus, Plus, X } from "lucide-react";
import { useId, useState } from "react";
import type { Product } from "@/data/store";
import { addToBag } from "@/lib/bag-store";
import { formatPrice } from "@/lib/format";
import { ProductMedia } from "./product-media";

type ProductSheetProps = {
  product: Product;
  /** Tamanho filtrado na vitrine: já vem escolhido se a peça tiver. */
  initialSize?: string;
  onClose: () => void;
  onOpenBag: () => void;
};

const optionClass =
  "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-field px-4 text-[15px] font-medium transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

/** Conteúdo do painel da peça. Recebe `key` pelo id, então cada peça começa com a seleção limpa. */
export const ProductSheet = ({ product, initialSize = "", onClose, onOpenBag }: ProductSheetProps) => {
  const formId = useId();
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  // Tamanho único já vem escolhido; nos demais o cliente precisa decidir.
  const [size, setSize] = useState(
    product.sizes.length === 1 ? product.sizes[0] : product.sizes.includes(initialSize) ? initialSize : "",
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const colorHex = product.colors.find(({ name }) => name === color)?.hex;
  const ready = !product.soldOut && size !== "" && (product.colors.length === 0 || color !== "");

  // Mudou a escolha depois de adicionar: o botão volta a ser "Adicionar".
  const change =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setAdded(false);
    };

  const handleAdd = () => {
    addToBag({ productId: product.id, color: color || "Cor única", size, quantity });
    setAdded(true);
  };

  return (
    <div className="flex max-h-[92dvh] flex-col sm:max-h-[88dvh] sm:flex-row">
      <div className="relative aspect-3/2 shrink-0 bg-media sm:aspect-auto sm:min-h-[460px] sm:w-1/2">
        {/* Posição absoluta: sem ela, a proporção do desenho estica a área da foto no celular. */}
        <div className="absolute inset-0">
          <ProductMedia product={product} colorHex={colorHex} />
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-3 right-3 flex size-11 cursor-pointer items-center justify-center rounded-full bg-page/90 text-ink shadow-sm transition-colors hover:bg-page sm:hidden"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div data-sheet-scroll className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={`${formId}-title`} className="text-2xl font-semibold tracking-tight">
              {product.name}
            </h2>
            <p className="mt-1 text-xl tabular-nums">{formatPrice(product.price)}</p>
            {product.code && <p className="mt-1 text-[13px] text-ink-soft tabular-nums">Cód. {product.code}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mt-1 -mr-2 hidden size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink sm:flex"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        {product.description && <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{product.description}</p>}

        {product.colors.length > 0 && (
          <fieldset className="mt-6">
            <legend className="text-[15px] font-medium">
              Cor<span className="font-normal text-ink-soft">{color && ` · ${color}`}</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {product.colors.map(({ name, hex }) => (
                <label
                  key={name}
                  title={name}
                  className="flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-transparent transition-colors has-checked:border-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio"
                    name={`${formId}-color`}
                    value={name}
                    checked={color === name}
                    onChange={() => change(setColor)(name)}
                    className="sr-only"
                  />
                  <span className="size-8 rounded-full border border-field" style={{ backgroundColor: hex }} />
                  <span className="sr-only">{name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset className="mt-6">
          <legend className="text-[15px] font-medium">Tamanho</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <label key={option} className={optionClass}>
                <input
                  type="radio"
                  name={`${formId}-size`}
                  value={option}
                  checked={size === option}
                  onChange={() => change(setSize)(option)}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6 flex items-center justify-between">
          <span className="text-[15px] font-medium">Quantidade</span>
          <div className="flex items-center rounded-full bg-surface">
            <button
              type="button"
              onClick={() => change(setQuantity)(Math.max(1, quantity - 1))}
              aria-label="Diminuir quantidade"
              className="flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-line/50"
            >
              <Minus className="size-[18px]" aria-hidden="true" />
            </button>
            <span className="min-w-6 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => change(setQuantity)(Math.min(10, quantity + 1))}
              aria-label="Aumentar quantidade"
              className="flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-line/50"
            >
              <Plus className="size-[18px]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-auto pt-7">
          {product.soldOut ? (
            <p className="flex h-14 items-center justify-center rounded-full bg-surface px-6 text-[15px] font-medium text-ink-soft">
              Esgotado no momento
            </p>
          ) : added ? (
            <>
              <p className="mb-3 flex items-center justify-center gap-1.5 text-[15px] font-medium" role="status">
                <Check className="size-[18px] text-open" aria-hidden="true" />
                Peça adicionada à sacola.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-14 flex-1 cursor-pointer rounded-full border border-field px-4 text-[16px] font-semibold transition-colors hover:bg-surface"
                >
                  Ver mais peças
                </button>
                <button
                  type="button"
                  onClick={onOpenBag}
                  className="h-14 flex-1 cursor-pointer rounded-full bg-accent px-4 text-[16px] font-semibold text-accent-ink transition-opacity hover:opacity-90"
                >
                  Ver sacola
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              disabled={!ready}
              className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-accent px-6 text-[17px] font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-surface disabled:text-ink-soft disabled:opacity-100"
            >
              {ready ? "Adicionar à sacola" : "Escolha o tamanho"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
