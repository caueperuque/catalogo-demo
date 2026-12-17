import { useSyncExternalStore } from "react";

/** Uma linha da sacola: a mesma peça em outra cor ou tamanho é outra linha. */
export type BagLine = { productId: string; color: string; size: string; quantity: number };

const STORAGE_KEY = "catalogo:sacola";
const MAX_PER_LINE = 10;
const EMPTY: readonly BagLine[] = Object.freeze([]);

let bag: readonly BagLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

const isLine = (value: unknown): value is BagLine => {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.productId === "string" &&
    typeof line.color === "string" &&
    typeof line.size === "string" &&
    Number.isInteger(line.quantity) &&
    (line.quantity as number) > 0 &&
    (line.quantity as number) <= MAX_PER_LINE
  );
};

const load = (): readonly BagLine[] => {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter(isLine) : EMPTY;
  } catch {
    return EMPTY;
  }
};

const getSnapshot = () => {
  if (!loaded) {
    loaded = true;
    bag = load();
  }
  return bag;
};

const getServerSnapshot = () => EMPTY;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const commit = (next: readonly BagLine[]) => {
  bag = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Sem armazenamento, a sacola segue em memória.
  }
  listeners.forEach((listener) => listener());
};

const isSameLine = (a: BagLine, b: Omit<BagLine, "quantity">) =>
  a.productId === b.productId && a.color === b.color && a.size === b.size;

export const addToBag = (line: BagLine) => {
  const current = getSnapshot();
  const existing = current.find((item) => isSameLine(item, line));
  const quantity = Math.min(MAX_PER_LINE, (existing?.quantity ?? 0) + line.quantity);

  commit(
    existing
      ? current.map((item) => (item === existing ? { ...item, quantity } : item))
      : [...current, { ...line, quantity }],
  );
};

export const setLineQuantity = (line: Omit<BagLine, "quantity">, quantity: number) => {
  const clamped = Math.max(0, Math.min(MAX_PER_LINE, quantity));
  const current = getSnapshot();

  commit(
    clamped === 0
      ? current.filter((item) => !isSameLine(item, line))
      : current.map((item) => (isSameLine(item, line) ? { ...item, quantity: clamped } : item)),
  );
};

export const clearBag = () => commit(EMPTY);

/** Devolve à sacola as linhas guardadas antes de esvaziar. */
export const restoreBag = (lines: readonly BagLine[]) => commit(lines);

export const useBag = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
