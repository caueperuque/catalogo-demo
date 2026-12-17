"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { normalize } from "@/lib/format";

export type SelectOption = { value: string; label: string };

type SelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  /** id do elemento que nomeia o campo (o texto do rótulo). */
  labelledBy: string;
  placeholder?: string;
  searchPlaceholder?: string;
  /** Esconde a busca em listas curtas, onde ela só ocuparia espaço. */
  searchable?: boolean;
  invalid?: boolean;
  onBlur?: () => void;
  /** Classes do contêiner; por padrão, o espaço abaixo do rótulo. */
  className?: string;
};

/** Altura reservada para a lista aberta, usada para decidir se ela abre para cima. */
const PANEL_HEIGHT = 360;

/**
 * Select do projeto: mostra as opções em um painel próprio, com busca.
 * Teclado: setas movem, Enter escolhe, Esc fecha e devolve o foco ao campo.
 */
export const Select = ({
  value,
  onChange,
  options,
  labelledBy,
  placeholder = "Selecione",
  searchPlaceholder = "Buscar",
  searchable = true,
  invalid = false,
  onBlur,
  className = "mt-2",
}: SelectProps) => {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const selected = options.find((option) => option.value === value);

  const visible = useMemo(() => {
    const term = normalize(query.trim());
    return term ? options.filter(({ label }) => normalize(label).includes(term)) : options;
  }, [options, query]);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    onBlur?.();
    if (returnFocus) triggerRef.current?.focus();
  };

  const openPanel = () => {
    const box = triggerRef.current?.getBoundingClientRect();
    const spaceBelow = box ? window.innerHeight - box.bottom : PANEL_HEIGHT;
    setOpenUp(spaceBelow < PANEL_HEIGHT && (box?.top ?? 0) > spaceBelow);
    setQuery("");
    setActiveIndex(Math.max(0, options.findIndex((option) => option.value === value)));
    setOpen(true);
  };

  const choose = (option: SelectOption) => {
    onChange(option.value);
    close(true);
  };

  // Fecha ao clicar ou tocar fora do campo.
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        onBlur?.();
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open, onBlur]);

  // Mantém a opção ativa visível rolando só a lista, sem mexer na página.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[activeIndex] as HTMLElement | undefined;
    if (!open || !list || !item) return;

    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
  }, [open, activeIndex]);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => (visible.length ? (current + step + visible.length) % visible.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (visible[activeIndex]) choose(visible[activeIndex]);
    } else if (event.key === "Escape") {
      // Dentro de um <dialog>, o Esc fecharia a janela inteira; aqui ele fecha só a lista.
      event.preventDefault();
      event.stopPropagation();
      close(true);
    } else if (event.key === "Tab") {
      close(false);
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${labelledBy} ${id}-value`}
        aria-invalid={invalid ? "true" : undefined}
        onClick={() => (open ? close(false) : openPanel())}
        onKeyDown={(event) => {
          if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            openPanel();
          } else if (open && !searchable) {
            handleKeyDown(event);
          }
        }}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-field bg-page py-3 pr-3.5 pl-4 text-left text-[16px] transition-colors hover:border-ink focus-visible:border-accent aria-expanded:border-accent aria-invalid:border-red-500"
      >
        <span id={`${id}-value`} className={`truncate ${selected ? "" : "text-ink-soft"}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown
          className={`size-[18px] shrink-0 text-ink-soft transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className={`absolute inset-x-0 z-50 overflow-hidden rounded-2xl border border-line bg-page shadow-[0_12px_40px_rgba(0,0,0,0.16)] ${
            openUp ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {searchable && (
            <label className="relative block border-b border-line">
              <span className="sr-only">{searchPlaceholder}</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-ink-soft"
                aria-hidden="true"
              />
              <input
                type="text"
                // O painel só existe depois de um clique do usuário, então o foco aqui é o esperado.
                autoFocus
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                aria-controls={`${id}-list`}
                aria-activedescendant={visible[activeIndex] ? `${id}-option-${visible[activeIndex].value}` : undefined}
                autoComplete="off"
                className="no-focus-ring h-12 w-full bg-transparent pr-4 pl-11 text-[16px] placeholder:text-ink-soft"
              />
            </label>
          )}

          <ul ref={listRef} id={`${id}-list`} role="listbox" aria-labelledby={labelledBy} className="relative max-h-72 overflow-y-auto overscroll-contain p-1.5">
            {visible.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <li
                  key={option.value}
                  id={`${id}-option-${option.value}`}
                  role="option"
                  aria-selected={isSelected}
                  // Evita que o clique tire o foco da busca antes de a escolha ser registrada.
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                  onPointerMove={() => setActiveIndex(index)}
                  className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-[16px] ${
                    index === activeIndex ? "bg-surface" : ""
                  } ${isSelected ? "font-medium" : ""}`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && <Check className="size-[18px] shrink-0 text-accent" aria-hidden="true" />}
                </li>
              );
            })}
            {visible.length === 0 && <li className="px-3 py-4 text-center text-[15px] text-ink-soft">Nenhuma opção encontrada.</li>}
          </ul>
        </div>
      )}
    </div>
  );
};
