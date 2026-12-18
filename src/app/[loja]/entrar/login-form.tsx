"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { signIn } from "../actions";

export const LoginForm = ({ slug, storeName }: { slug: string; storeName: string }) => {
  const [lastError, action, pending] = useActionState(signIn.bind(null, slug), "");
  // O erro some assim que a pessoa volta a digitar e só reaparece se a nova tentativa falhar.
  const [edited, setEdited] = useState(false);
  const error = edited ? "" : lastError;
  const [visible, setVisible] = useState(false);

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-10">
      <p className="text-[15px] font-medium text-ink-soft">{storeName}</p>
      <h1 className="display mt-2 text-[34px]">Entrar no painel</h1>
      <p className="mt-3 text-[15px] leading-snug text-ink-soft">
        É aqui que a loja cadastra as peças, os preços e as fotos.
      </p>

      <form
        action={(form) => {
          setEdited(false);
          action(form);
        }}
        className="mt-8 grid gap-5"
      >
        <div>
          <label htmlFor="senha" className="text-[15px] font-medium">
            Senha do painel
          </label>
          <div className="relative mt-2">
            <input
              id="senha"
              name="senha"
              type={visible ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoFocus
              onChange={() => setEdited(true)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "senha-erro" : undefined}
              className="w-full rounded-xl border border-field bg-page py-3 pr-14 pl-4 text-[16px] focus-visible:border-accent focus-visible:outline-none aria-invalid:border-red-500"
            />
            {/* Senha longa digitada no celular: poder ver o que foi escrito evita errar e travar o painel. */}
            <button
              type="button"
              onClick={() => setVisible((current) => !current)}
              aria-pressed={visible}
              aria-label={visible ? "Esconder a senha" : "Mostrar a senha"}
              className="absolute inset-y-0 right-1 my-auto flex size-11 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
            >
              {visible ? (
                <EyeOff className="size-5" aria-hidden="true" />
              ) : (
                <Eye className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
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
        <Link href={`/${slug}`} className="inline-block py-3 font-medium text-ink underline underline-offset-4">
          Voltar ao catálogo
        </Link>
      </p>
    </main>
  );
};
