import { useRef, type MouseEvent, type PointerEvent } from "react";

/**
 * Fecha o diálogo ao tocar no fundo escuro (o próprio <dialog>, fora do painel).
 *
 * Só vale quando o toque começa E termina no fundo. No celular, sair de um campo recolhe o
 * teclado e o diálogo muda de lugar entre o dedo encostar e soltar: sem essa trava, um toque
 * dado dentro do diálogo "terminava" no fundo e fechava tudo.
 */
export const useBackdropClose = (close: () => void) => {
  const startedOnBackdrop = useRef(false);

  return {
    onPointerDown: (event: PointerEvent<HTMLDialogElement>) => {
      const keyboardOpen = document.documentElement.hasAttribute("data-kb");
      startedOnBackdrop.current = event.target === event.currentTarget && !keyboardOpen;
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      const shouldClose = startedOnBackdrop.current && event.target === event.currentTarget;
      startedOnBackdrop.current = false;
      if (shouldClose) close();
    },
  };
};
