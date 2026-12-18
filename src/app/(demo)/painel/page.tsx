import type { Metadata } from "next";
import { Painel } from "@/components/painel/painel";
import { store } from "@/data/store";
import { DemoShopProvider } from "@/lib/shop";

export const metadata: Metadata = {
  title: `Painel · ${store.name}`,
  // Tela de gestão: não é para aparecer em busca.
  robots: { index: false },
};

export default function PainelPage() {
  return (
    <DemoShopProvider>
      <Painel />
    </DemoShopProvider>
  );
}
