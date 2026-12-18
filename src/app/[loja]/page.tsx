import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { Storefront } from "@/components/storefront";
import { formatPrice } from "@/lib/format";
import { getShop } from "@/server/shops";
import { ShopLoader, ShopSkeleton } from "./shop-loader";

type PageProps = { params: Promise<{ loja: string }>; searchParams: Promise<{ p?: string | string[] }> };

export const generateMetadata = async ({ params, searchParams }: PageProps): Promise<Metadata> => {
  const shop = await getShop((await params).loja);
  if (!shop) return { title: "Loja não encontrada" };

  const { name, kind, city } = shop.store;
  const openGraph = { type: "website" as const, locale: "pt_BR", siteName: name };

  // Link de uma peça (?p=14): a prévia no WhatsApp mostra a foto, o nome e o preço dela.
  const code = Number((await searchParams).p);
  const product = code ? shop.products.find((item) => item.code === code) : undefined;
  if (product) {
    const title = `${product.name} · ${name}`;
    const description = `${formatPrice(product.price)} · Cód. ${code}. Veja tamanhos e cores e consulte a disponibilidade pelo WhatsApp.`;
    const images = product.image?.startsWith("https://") ? [product.image] : undefined;
    return { title, description, openGraph: { ...openGraph, title, description, images } };
  }

  const title = `${name} · Catálogo`;
  const description = `${[kind, city].filter(Boolean).join(" em ") || name}. Veja as peças, escolha tamanho e cor e consulte a disponibilidade pelo WhatsApp.`;
  // Sem peça no link, a prévia usa a foto da peça mais nova, para o link da loja não ir sem imagem.
  const cover = shop.products.find((item) => item.image?.startsWith("https://"))?.image;
  return { title, description, openGraph: { ...openGraph, title, description, images: cover ? [cover] : undefined } };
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
