"use client";

import Link from "next/link";
import { useShop } from "@/lib/shop";

const linkClass = "inline-block py-3 font-medium text-ink underline underline-offset-4";

export const SiteFooter = () => {
  const { store, base, demo } = useShop();
  const place = [store.address, store.city].filter(Boolean).join(", ");

  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-10 text-[13px] leading-relaxed text-ink-soft">
        {demo ? (
          <>
            <p>
              {store.name} é uma loja fictícia. Esta página é uma demonstração de catálogo digital feita pela{" "}
              <a href="https://caue-peruque.vercel.app" target="_blank" rel="noreferrer" className={linkClass}>
                BM Softwares
              </a>
              . As consultas de teste chegam no WhatsApp da BM Softwares, não em uma loja.
            </p>
            <p className="mt-1">
              <Link href="/painel" className={linkClass}>
                Ver o painel do lojista
              </Link>
              , onde a loja cadastra as peças, os preços e as fotos.
            </p>
          </>
        ) : (
          <>
            {store.address && (
              <p>
                Loja física
                {/* Em linha própria e com área de toque inteira: é o link que leva ao mapa. */}
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name}, ${place}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-fit py-3 font-medium text-ink underline underline-offset-4"
                >
                  {place}
                </a>
              </p>
            )}
            <p>
              {store.name}
              {!store.address && store.city ? ` · ${store.city}` : ""}. As consultas deste catálogo vão direto para o
              WhatsApp da loja.
            </p>
            <p className="mt-1">
              Catálogo feito pela{" "}
              <a href="https://caue-peruque.vercel.app" target="_blank" rel="noreferrer" className={linkClass}>
                BM Softwares
              </a>
              .{" "}
              <Link href={`${base}/painel`} className={linkClass}>
                Área do lojista
              </Link>
            </p>
          </>
        )}
      </div>
    </footer>
  );
};
