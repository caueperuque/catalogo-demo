import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Painel } from "@/components/painel/painel";
import { hasSession } from "@/server/auth";
import { ShopLoader, ShopSkeleton } from "../shop-loader";

type PageProps = { params: Promise<{ loja: string }> };

export const metadata: Metadata = { title: "Painel da loja", robots: { index: false } };

const Guarded = async ({ params }: PageProps) => {
  const { loja } = await params;
  // Sem sessão válida desta loja, o painel nem chega a ser montado.
  if (!(await hasSession(loja))) redirect(`/${loja}/entrar`);

  return (
    <ShopLoader slug={Promise.resolve(loja)}>
      <Painel />
    </ShopLoader>
  );
};

export default function PainelPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ShopSkeleton />}>
      <Guarded params={params} />
    </Suspense>
  );
}
