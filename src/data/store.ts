/**
 * Tudo o que muda de uma loja para outra fica neste arquivo:
 * nome, cores, WhatsApp, categorias e os produtos de exemplo.
 * Os produtos daqui são o ponto de partida; o lojista altera pelo painel.
 */

export type GarmentKind = "camiseta" | "camisa" | "moletom" | "calca" | "bermuda" | "vestido" | "bone" | "bolsa";

export type ProductColor = { name: string; hex: string };

export type Product = {
  id: string;
  /** Número curto da peça na loja, para ela ser achada sem depender do nome. */
  code?: number;
  name: string;
  description: string;
  /** Preço em centavos, para não somar ponto flutuante. */
  price: number;
  categoryId: string;
  sizes: string[];
  colors: ProductColor[];
  /** Foto da peça: caminho em /public ou imagem enviada pelo painel. */
  image?: string;
  /** Desenho usado enquanto a peça não tem foto. */
  art?: GarmentKind;
  /** Selo curto sobre a foto: "Novo", "Mais vendida". */
  tag?: string;
  soldOut?: boolean;
};

export type Category = { id: string; name: string };

export type Store = {
  name: string;
  kind: string;
  headline: string;
  tagline: string;
  city: string;
  /** Rua, número e bairro da loja física, quando ela atende no local. */
  address?: string;
  /** Só dígitos, com DDI: é para onde a consulta é enviada. */
  whatsapp: string;
  instagram?: string;
  brand: { light: string; dark: string; onLight: string; onDark: string };
  categories: Category[];
  sizeOptions: string[];
};

export const store: Store = {
  name: "Aurora",
  kind: "Moda casual",
  headline: "Peças para usar todo dia.",
  tagline: "Escolha a peça, o tamanho e a cor. A gente confirma a disponibilidade pelo WhatsApp.",
  city: "Presidente Prudente, SP",
  whatsapp: "5518996640040",
  instagram: "aurora.modacasual",
  brand: { light: "#1d1d1f", dark: "#f5f5f7", onLight: "#ffffff", onDark: "#000000" },
  categories: [
    { id: "camisetas", name: "Camisetas" },
    { id: "camisas", name: "Camisas" },
    { id: "calcas", name: "Calças e bermudas" },
    { id: "vestidos", name: "Vestidos" },
    { id: "moletons", name: "Moletons" },
    { id: "acessorios", name: "Acessórios" },
  ],
  sizeOptions: ["PP", "P", "M", "G", "GG", "36", "38", "40", "42", "44", "46", "Único"],
};

const LETTER_SIZES = ["PP", "P", "M", "G", "GG"];
const NUMBER_SIZES = ["36", "38", "40", "42", "44", "46"];

const colors = {
  offWhite: { name: "Off-white", hex: "#f2efe8" },
  preto: { name: "Preto", hex: "#232326" },
  musgo: { name: "Verde-musgo", hex: "#5b6b4f" },
  areia: { name: "Areia", hex: "#d9c8ae" },
  grafite: { name: "Grafite", hex: "#55555b" },
  branco: { name: "Branco", hex: "#fafafa" },
  azulClaro: { name: "Azul-claro", hex: "#a9c4dc" },
  vinho: { name: "Vinho", hex: "#7a2e35" },
  caqui: { name: "Caqui", hex: "#b59b6e" },
  jeans: { name: "Azul jeans", hex: "#4a6a8f" },
  marinho: { name: "Marinho", hex: "#26364f" },
  terracota: { name: "Terracota", hex: "#b5583a" },
  mescla: { name: "Cinza mescla", hex: "#b9b9bd" },
  cru: { name: "Cru", hex: "#e6ddc8" },
} satisfies Record<string, ProductColor>;

const seedList: Product[] = [
  {
    id: "camiseta-basica",
    name: "Camiseta básica",
    description: "Algodão penteado, gola redonda e modelagem reta. Não encolhe na lavagem.",
    price: 7990,
    categoryId: "camisetas",
    sizes: LETTER_SIZES,
    colors: [colors.offWhite, colors.preto, colors.musgo],
    art: "camiseta",
    tag: "Mais vendida",
  },
  {
    id: "camiseta-oversized",
    name: "Camiseta oversized",
    description: "Malha encorpada, ombro caído e comprimento alongado.",
    price: 9990,
    categoryId: "camisetas",
    sizes: ["P", "M", "G", "GG"],
    colors: [colors.areia, colors.grafite],
    art: "camiseta",
  },
  {
    id: "camisa-linho",
    name: "Camisa de linho",
    description: "Linho misto, manga longa e botões de madrepérola. Leve para o calor.",
    price: 18990,
    categoryId: "camisas",
    sizes: LETTER_SIZES,
    colors: [colors.azulClaro, colors.branco],
    art: "camisa",
    tag: "Novo",
  },
  {
    id: "camisa-flanela",
    name: "Camisa de flanela",
    description: "Flanela macia, com bolso no peito. Boa para usar aberta por cima da camiseta.",
    price: 16990,
    categoryId: "camisas",
    sizes: ["P", "M", "G", "GG"],
    colors: [colors.vinho, colors.marinho],
    art: "camisa",
  },
  {
    id: "calca-alfaiataria",
    name: "Calça de alfaiataria",
    description: "Cintura alta, pregas na frente e barra reta.",
    price: 21990,
    categoryId: "calcas",
    sizes: NUMBER_SIZES,
    colors: [colors.preto, colors.caqui],
    art: "calca",
  },
  {
    id: "calca-jeans-reta",
    name: "Calça jeans reta",
    description: "Jeans 100% algodão, lavagem média e corte reto.",
    price: 19990,
    categoryId: "calcas",
    sizes: NUMBER_SIZES,
    colors: [colors.jeans],
    art: "calca",
  },
  {
    id: "bermuda-sarja",
    name: "Bermuda de sarja",
    description: "Sarja com elastano, bolsos laterais e comprimento acima do joelho.",
    price: 12990,
    categoryId: "calcas",
    sizes: ["38", "40", "42", "44", "46"],
    colors: [colors.caqui, colors.marinho],
    art: "bermuda",
  },
  {
    id: "vestido-midi",
    name: "Vestido midi",
    description: "Viscose fluida, alças reguláveis e saia evasê.",
    price: 23990,
    categoryId: "vestidos",
    sizes: LETTER_SIZES,
    colors: [colors.terracota, colors.preto],
    art: "vestido",
    tag: "Novo",
  },
  {
    id: "vestido-chemise",
    name: "Vestido chemise",
    description: "Abotoamento frontal e faixa para marcar a cintura.",
    price: 25990,
    categoryId: "vestidos",
    sizes: ["P", "M", "G"],
    colors: [colors.musgo, colors.areia],
    art: "vestido",
  },
  {
    id: "moletom-canguru",
    name: "Moletom canguru",
    description: "Moletom peluciado por dentro, com capuz e bolso frontal.",
    price: 24990,
    categoryId: "moletons",
    sizes: LETTER_SIZES,
    colors: [colors.mescla, colors.marinho],
    art: "moletom",
  },
  {
    id: "bone-aba-curva",
    name: "Boné aba curva",
    description: "Sarja lavada, com regulagem de metal atrás.",
    price: 6990,
    categoryId: "acessorios",
    sizes: ["Único"],
    colors: [colors.preto, colors.areia],
    art: "bone",
  },
  {
    id: "bolsa-tote",
    name: "Bolsa tote de lona",
    description: "Lona resistente, alças longas e bolso interno.",
    price: 11990,
    categoryId: "acessorios",
    sizes: ["Único"],
    colors: [colors.cru],
    art: "bolsa",
    soldOut: true,
  },
];

/** Peças de exemplo, numeradas na ordem em que aparecem. */
export const seedProducts: Product[] = seedList.map((product, index) => ({ ...product, code: index + 1 }));
