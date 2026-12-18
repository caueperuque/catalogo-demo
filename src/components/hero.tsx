"use client";

import { useShop } from "@/lib/shop";
import { GarmentArt } from "./garment-art";

/**
 * Capa da loja. No celular ela é curta e sem os desenhos,
 * para as peças aparecerem já na primeira tela.
 */
export const Hero = () => {
  const { store } = useShop();

  return (
    <section id="topo" className="mx-auto max-w-6xl px-5 pt-4 sm:pt-8">
      <div className="grid items-center overflow-hidden rounded-3xl bg-surface sm:grid-cols-2 sm:gap-2">
        <div className="p-5 sm:p-12">
          <p className="hidden text-[15px] font-medium text-ink-soft sm:block">{store.kind}</p>
          <h1 className="display text-[28px] sm:mt-2 sm:text-[60px]">{store.headline}</h1>
          <p className="mt-2 max-w-md text-[15px] leading-snug text-ink-soft sm:mt-4 sm:text-[17px]">{store.tagline}</p>
        </div>
        {/* Decoração: três peças do catálogo de exemplo. Trocar por uma foto da loja quando houver. */}
        <div className="hidden items-end justify-center gap-1 px-8 pt-8 text-ink sm:flex">
          <GarmentArt kind="camisa" color="#a9c4dc" className="w-1/3 max-w-40" />
          <GarmentArt kind="vestido" color="#b5583a" className="w-1/3 max-w-40" />
          <GarmentArt kind="calca" color="#b59b6e" className="w-1/3 max-w-40" />
        </div>
      </div>
    </section>
  );
};
