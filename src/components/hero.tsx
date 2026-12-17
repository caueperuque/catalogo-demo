import { store } from "@/data/store";
import { GarmentArt } from "./garment-art";

export const Hero = () => (
  <section id="topo" className="mx-auto max-w-6xl px-5 pt-5 sm:pt-8">
    <div className="grid items-center gap-2 overflow-hidden rounded-3xl bg-surface sm:grid-cols-2">
      <div className="p-6 pb-0 sm:p-12">
        <p className="text-[15px] font-medium text-ink-soft">{store.kind}</p>
        <h1 className="display mt-2 text-[40px] sm:text-[60px]">{store.headline}</h1>
        <p className="mt-4 max-w-md text-[17px] leading-snug text-ink-soft">{store.tagline}</p>
      </div>
      {/* Decoração: três peças do catálogo de exemplo. Trocar por uma foto da loja quando houver. */}
      <div className="flex items-end justify-center gap-1 px-6 pt-2 text-ink sm:px-8 sm:pt-8">
        <GarmentArt kind="camisa" color="#a9c4dc" className="w-1/3 max-w-40" />
        <GarmentArt kind="vestido" color="#b5583a" className="w-1/3 max-w-40" />
        <GarmentArt kind="calca" color="#b59b6e" className="w-1/3 max-w-40" />
      </div>
    </div>
  </section>
);
