import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { Storefront } from "@/components/storefront";
import { getShop } from "@/server/shops";
import { ShopLoader, ShopSkeleton } from "./shop-loader";

type PageProps = { params: Promise<{ loja: string }> };

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  const shop = await getShop((await params).loja);
  if (!shop) return { title: "Loja não encontrada" };

  const { name, kind, city } = shop.store;
  const title = `${name} · Catálogo`;
  const description = `${[kind, city].filter(Boolean).join(" em ") || name}. Veja as peças, escolha tamanho e cor e consulte a disponibilidade pelo WhatsApp.`;
  return { title, description, openGraph: { type: "website", locale: "pt_BR", siteName: name, title, description } };
};

export default function ShopPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <ShopLoader slug={params.then(({ loja }) => loja)}>
        <Storefront />
        <SiteFooter />
      </ShopLoader>
    </Suspense>
  );
}
