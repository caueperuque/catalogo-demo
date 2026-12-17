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

/** Texto de preço → centavos ("129,90" → 12990). Devolve null quando não é um preço válido. */
export const parsePrice = (text: string) => {
  // Aceita como a pessoa escreve: "R$ 1.299,90", "1299,90", "1299.9", "1.299".
  const clean = text.replace(/r\$/i, "").replace(/\s/g, "");
  const normalized = clean.includes(",")
    ? clean.replace(/\./g, "").replace(",", ".")
    : /^\d{1,3}(\.\d{3})+$/.test(clean)
      ? clean.replace(/\./g, "")
      : clean;

  const match = /^(\d{1,6})(?:\.(\d{1,2}))?$/.exec(normalized);
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] ?? "0").padEnd(2, "0"));
};

/** 12990 → "129,90", para preencher o campo de preço na edição. */
export const formatPriceInput = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");
