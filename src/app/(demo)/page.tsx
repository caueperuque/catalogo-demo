import { SiteFooter } from "@/components/site-footer";
import { Storefront } from "@/components/storefront";
import { DemoShopProvider } from "@/lib/shop";

export default function Home() {
  return (
    <DemoShopProvider>
      <Storefront />
      <SiteFooter />
    </DemoShopProvider>
  );
}
