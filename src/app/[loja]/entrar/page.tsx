import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { hasSession } from "@/server/auth";
import { getShop } from "@/server/shops";
import { LoginForm } from "./login-form";

type PageProps = { params: Promise<{ loja: string }> };

export const metadata: Metadata = { title: "Entrar no painel", robots: { index: false } };

const Login = async ({ params }: PageProps) => {
  const { loja } = await params;
  const shop = await getShop(loja);
  if (!shop) notFound();
  if (await hasSession(loja)) redirect(`/${loja}/painel`);

  return <LoginForm slug={loja} storeName={shop.store.name} />;
};

export default function LoginPage({ params }: PageProps) {
  return (
    <Suspense fallback={<main className="min-h-dvh" aria-busy="true" />}>
      <Login params={params} />
    </Suspense>
  );
}
