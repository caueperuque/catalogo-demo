import Link from "next/link";
import { store } from "@/data/store";

export const SiteFooter = () => (
  <footer className="border-t border-line">
    <div className="mx-auto max-w-6xl px-5 py-10 text-[13px] leading-relaxed text-ink-soft">
      <p>
        {store.name} é uma loja fictícia. Esta página é uma demonstração de catálogo digital feita pela{" "}
        <a
          href="https://caue-peruque.vercel.app"
          target="_blank"
          rel="noreferrer"
          className="inline-block py-3 font-medium text-ink underline underline-offset-4"
        >
          BM Softwares
        </a>
        . As consultas de teste chegam no WhatsApp da BM Softwares, não em uma loja.
      </p>
      <p className="mt-1">
        <Link href="/painel" className="inline-block py-3 font-medium text-ink underline underline-offset-4">
          Ver o painel do lojista
        </Link>
        , onde a loja cadastra as peças, os preços e as fotos.
      </p>
    </div>
  </footer>
);
