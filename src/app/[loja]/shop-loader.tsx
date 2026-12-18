import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { RemoteShopProvider } from "@/lib/remote-shop";
import { getShop } from "@/server/shops";

/** Busca a loja no banco e entrega às telas; endereço sem loja cai na página de não encontrado. */
export const ShopLoader = async ({ slug, children }: { slug: Promise<string>; children: ReactNode }) => {
  const loja = await slug;
  const shop = await getShop(loja);
  if (!shop) notFound();

  return (
    <RemoteShopProvider slug={loja} store={shop.store} products={shop.products} options={shop.options}>
      {children}
    </RemoteShopProvider>
  );
};

/** Enquanto a loja carrega: a forma da página, sem conteúdo, para nada pular de lugar depois. */
export const ShopSkeleton = () => (
  <div aria-busy="true" className="mx-auto max-w-6xl px-5 pt-4">
    <span className="sr-only">Carregando o catálogo…</span>
    <div className="h-13" />
    <div className="h-36 animate-pulse rounded-3xl bg-surface sm:h-72 motion-reduce:animate-none" />
    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="aspect-[4/5] animate-pulse rounded-2xl bg-surface motion-reduce:animate-none" />
      ))}
    </div>
  </div>
);
