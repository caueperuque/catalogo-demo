const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const formatPrice = (cents: number) => currency.format(cents / 100);

/** Tira acentos e caixa para a busca achar "acai" em "Açaí". */
export const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export const pluralize = (count: number, singular: string, plural: string) =>
  `${count} ${count === 1 ? singular : plural}`;

/** "129,90" ou "129" → 12990. Devolve null quando o texto não é um preço válido. */
export const parsePrice = (text: string) => {
  const match = /^\s*(\d{1,6})(?:[.,](\d{1,2}))?\s*$/.exec(text);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "0").padEnd(2, "0"));
};

/** 12990 → "129,90", para preencher o campo de preço na edição. */
export const formatPriceInput = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
