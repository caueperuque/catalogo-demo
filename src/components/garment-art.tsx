import type { ReactNode } from "react";
import type { GarmentKind } from "@/data/store";

type GarmentArtProps = {
  kind: GarmentKind;
  color: string;
  className?: string;
};

/** Contorno discreto na cor do texto, para a peça não sumir quando tem a cor do fundo. */
const outline = { stroke: "currentColor", strokeOpacity: 0.22, strokeWidth: 1.5, strokeLinejoin: "round" } as const;
const detail = { fill: "none", stroke: "currentColor", strokeOpacity: 0.28, strokeWidth: 1.5, strokeLinecap: "round" } as const;

const shapes: Record<GarmentKind, (color: string) => ReactNode> = {
  camiseta: (color) => (
    <>
      <path d="M70 42 40 56 18 92l24 17 13-16v108h90V93l13 16 24-17-22-36-30-14q-30 22-60 0Z" fill={color} {...outline} />
      <path d="M70 42q30 22 60 0" {...detail} />
    </>
  ),
  camisa: (color) => (
    <>
      <path d="M72 38 44 50 20 152l24 8 14-58v102h84V102l14 58 24-8-24-102-28-12-28 22Z" fill={color} {...outline} />
      <path d="M100 60v144M72 38l28 22 28-22M86 98h-14v14" {...detail} />
    </>
  ),
  moletom: (color) => (
    <>
      <path d="M70 44 42 58 18 156l24 8 16-58v98h84v-98l16 58 24-8-24-98-28-14Z" fill={color} {...outline} />
      <path d="M70 44q30-40 60 0-30 26-60 0Z" fill={color} {...outline} />
      <path d="M76 160h48v30H76ZM94 64v26M106 64v26" {...detail} />
    </>
  ),
  calca: (color) => (
    <>
      <path d="M62 28h76l12 184h-38L100 92 88 212H50Z" fill={color} {...outline} />
      <path d="M62 44h76M100 44v48" {...detail} />
    </>
  ),
  bermuda: (color) => (
    <>
      <path d="M58 62h84l12 96h-46l-8-48-8 48H46Z" fill={color} {...outline} />
      <path d="M58 78h84M100 78v32" {...detail} />
    </>
  ),
  vestido: (color) => (
    <>
      <path d="M80 30h12q8 14 16 0h12l6 52-14 16 44 110H44L88 98 74 82Z" fill={color} {...outline} />
      <path d="M88 98h24" {...detail} />
    </>
  ),
  bone: (color) => (
    <>
      <path d="M42 146q0-74 58-74t58 74Z" fill={color} {...outline} />
      <path d="M150 146q40-2 46 18-28-8-46-4Z" fill={color} {...outline} />
      <path d="M100 72v74M100 72q-26 30-26 74M100 72q26 30 26 74" {...detail} />
    </>
  ),
  bolsa: (color) => (
    <>
      <path d="M72 104q0-52 28-52t28 52" {...detail} strokeWidth={5} strokeOpacity={0.45} />
      <path d="M46 102h108l10 102H36Z" fill={color} {...outline} />
    </>
  ),
};

export const GarmentArt = ({ kind, color, className }: GarmentArtProps) => (
  <svg viewBox="0 0 200 240" className={className} aria-hidden="true">
    {shapes[kind](color)}
  </svg>
);
