"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/data/store";
import { GarmentArt } from "./garment-art";

type ProductMediaProps = {
  product: Pick<Product, "name" | "image" | "art" | "colors">;
  /** Cor mostrada no desenho; por padrão, a primeira da peça. */
  colorHex?: string;
  className?: string;
};

/** Foto da peça ou, na falta dela, o desenho de exemplo na cor escolhida. */
export const ProductMedia = ({ product, colorHex, className = "" }: ProductMediaProps) => {
  // Foto que não carrega (endereço fora do ar) cai no mesmo desenho de "sem foto", sem ícone quebrado.
  const [failedSrc, setFailedSrc] = useState<string>();

  if (product.image && product.image !== failedSrc) {
    return (
      // Fotos enviadas pelo painel são data URLs de tamanho variado, que o next/image não otimiza.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={product.image}
        alt={product.name}
        loading="lazy"
        onError={() => setFailedSrc(product.image)}
        className={`size-full object-cover ${className}`}
      />
    );
  }

  if (product.art) {
    return (
      <GarmentArt
        kind={product.art}
        color={colorHex ?? product.colors[0]?.hex ?? "#d2d2d7"}
        className={`size-full p-[12%] text-ink ${className}`}
      />
    );
  }

  return (
    <span className={`flex size-full items-center justify-center text-ink-soft ${className}`}>
      <ImageOff className="size-8" aria-hidden="true" />
      <span className="sr-only">{product.name}, sem foto</span>
    </span>
  );
};
