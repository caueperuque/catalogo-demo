"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "../actions";

export const LoginForm = ({ slug, storeName }: { slug: string; storeName: string }) => {
  const [error, action, pending] = useActionState(signIn.bind(null, slug), "");

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-10">
      <p className="text-[15px] font-medium text-ink-soft">{storeName}</p>
      <h1 className="display mt-2 text-[34px]">Entrar no painel</h1>
      <p className="mt-3 text-[15px] leading-snug text-ink-soft">
        É aqui que a loja cadastra as peças, os preços e as fotos.
      </p>

      <form action={action} className="mt-8 grid gap-5">
        <div>
          <label htmlFor="senha" className="text-[15px] font-medium">
            Senha do painel
          </label>
          <input
            id="senha"
            name="senha"
            type="password"
            autoComplete="current-password"
            required
            autoFocus
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "senha-erro" : undefined}
            className="mt-2 w-full rounded-xl border border-field bg-page px-4 py-3 text-[16px] focus-visible:border-accent focus-visible:outline-none aria-invalid:border-red-500"
          />
          {error && (
            <p id="senha-erro" role="alert" className="mt-1.5 text-[13px] font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="flex h-12 cursor-pointer items-center justify-center rounded-full bg-accent px-6 text-[16px] font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-default disabled:opacity-60"
        >
          {pending ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <p className="mt-6 text-[15px] text-ink-soft">
        Esqueceu a senha? Fale com a BM Softwares, que define uma nova.{" "}
        <Link href={`/${slug}`} className="inline-block py-2 font-medium text-ink underline underline-offset-4">
          Voltar ao catálogo
        </Link>
      </p>
    </main>
  );
};
