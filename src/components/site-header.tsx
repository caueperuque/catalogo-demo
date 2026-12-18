import { ShoppingBag } from "lucide-react";
import { useShop } from "@/lib/shop";
import { pluralize } from "@/lib/format";
import { ThemeToggle } from "./theme-toggle";

type SiteHeaderProps = {
  bagCount: number;
  onOpenBag: () => void;
};

export const SiteHeader = ({ bagCount, onOpenBag }: SiteHeaderProps) => {
  const { store } = useShop();

  return (
    <header className="bar sticky top-0 z-30 border-b border-line/60">
      <div className="mx-auto flex h-13 max-w-6xl items-center justify-between px-5">
        <a href="#topo" className="-ml-2 flex h-11 items-center px-2 text-[17px] font-semibold tracking-tight">
          {store.name}
        </a>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={bagCount > 0 ? `Abrir sacola, ${pluralize(bagCount, "peça", "peças")}` : "Abrir sacola, vazia"}
            className="relative flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-surface"
          >
            <ShoppingBag className="size-5" aria-hidden="true" />
            {bagCount > 0 && (
              <span className="absolute top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold text-accent-ink tabular-nums">
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
