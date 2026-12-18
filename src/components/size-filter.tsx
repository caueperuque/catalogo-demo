"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type SizeFilterProps = {
  sizes: string[];
  /** Tamanho escolhido; vazio mostra todos. */
  value: string;
  onChange: (size: string) => void;
};

const chipClass =
  "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border px-3.5 text-[15px] font-medium transition-colors";

/**
 * Filtro por tamanho: um botão na barra que abre as numerações disponíveis.
 * Fica recolhido para não aumentar a barra fixa; quando há um tamanho escolhido, o botão mostra qual.
 */
export const SizeFilter = ({ sizes, value, onChange }: SizeFilterProps) => {
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const closeOnOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [open]);

  const choose = (size: string) => {
    onChange(size);
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div
      ref={rootRef}
      className="relative shrink-0"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        setOpen(false);
        buttonRef.current?.focus();
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={panelId}
        className={`flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[15px] font-medium transition-colors ${
          value ? "border-ink bg-ink text-page" : "border-field text-ink hover:bg-surface"
        }`}
      >
        {value ? (
          <>
            <span className="sr-only">Tamanho escolhido: </span>
            <span aria-hidden="true">Tam.</span> {value}
          </>
        ) : (
          "Tamanho"
        )}
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          role="group"
          aria-label="Filtrar por tamanho"
          className="absolute top-full right-0 z-30 mt-2 w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-line bg-page p-3 shadow-[0_12px_40px_rgba(0,0,0,0.16)]"
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => choose("")}
              aria-pressed={value === ""}
              className={`${chipClass} ${value === "" ? "border-ink bg-ink text-page" : "border-field hover:bg-surface"}`}
            >
              Todos
            </button>
            {sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => choose(size)}
                aria-pressed={value === size}
                className={`${chipClass} ${value === size ? "border-ink bg-ink text-page" : "border-field hover:bg-surface"}`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
