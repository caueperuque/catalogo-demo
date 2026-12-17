import Link from "next/link";
import { store } from "@/data/store";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center px-6">
      <p className="text-[15px] font-medium text-ink-soft">{store.name}</p>
      <h1 className="display mt-2 text-[40px]">Página não encontrada.</h1>
      <p className="mt-4 text-[17px] leading-snug text-ink-soft">
        O endereço pode ter mudado ou a peça saiu do catálogo. As peças disponíveis estão na loja.
      </p>
      <Link
        href="/"
        className="mt-8 flex h-12 items-center rounded-full bg-accent px-6 text-[16px] font-semibold text-accent-ink transition-opacity hover:opacity-90"
      >
        Ver as peças
      </Link>
    </main>
  );
}
