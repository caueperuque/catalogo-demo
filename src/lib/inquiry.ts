import type { Product, Store } from "@/data/store";
import type { BagLine } from "./bag-store";
import { formatPrice } from "./format";

export type InquiryLine = BagLine & { product: Product; total: number };

/** Junta a sacola com o catálogo atual; peças removidas ou esgotadas depois ficam de fora. */
export const getInquiryLines = (bag: readonly BagLine[], products: Product[]): InquiryLine[] =>
  bag.flatMap((line) => {
    const product = products.find(({ id }) => id === line.productId);
    return product && !product.soldOut ? [{ ...line, product, total: product.price * line.quantity }] : [];
  });

export const getInquiryTotal = (lines: InquiryLine[]) => lines.reduce((sum, line) => sum + line.total, 0);

export const getInquiryCount = (lines: InquiryLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0);

/** Texto da consulta como chega no WhatsApp da loja (asteriscos viram negrito lá). */
/** Endereço que abre a loja já com a peça na tela; é o que a loja toca para ver a foto. */
export const getProductUrl = (shopUrl: string, product: Product) =>
  product.code ? `${shopUrl}?p=${product.code}` : shopUrl;

export const buildInquiryMessage = (
  store: Store,
  lines: InquiryLine[],
  details: { name: string; notes: string },
  shopUrl: string,
) => {
  const parts = [
    `*Consulta · ${store.name}*`,
    lines.length === 1
      ? "Olá! Tenho interesse nesta peça. Está disponível?"
      : "Olá! Tenho interesse nestas peças. Estão disponíveis?",
    "",
    // Cada peça vai com o código e o link dela: no WhatsApp, a primeira aparece com a foto.
    ...lines.flatMap(({ product, color, size, quantity, total }) => [
      `${quantity}x ${product.name} · ${color} · Tam. ${size} · ${formatPrice(total)}`,
      [product.code ? `Cód. ${product.code}` : "", shopUrl ? getProductUrl(shopUrl, product) : ""]
        .filter(Boolean)
        .join(" · "),
      "",
    ]),
    `Total estimado: ${formatPrice(getInquiryTotal(lines))}`,
  ];

  if (details.name.trim()) parts.push(`Nome: ${details.name.trim()}`);
  if (details.notes.trim()) parts.push(`Observações: ${details.notes.trim()}`);

  return parts.join("\n");
};

export const buildWhatsAppUrl = (store: Store, message: string) =>
  `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
