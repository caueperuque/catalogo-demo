"use client";

import { useEffect } from "react";

// Abaixo disso é barra do navegador recolhendo ou zoom, não teclado.
const KEYBOARD_MIN_HEIGHT = 120;

/**
 * No iPhone o teclado cobre a página sem encolher a área de layout, então um diálogo preso
 * ao rodapé fica com os botões atrás do teclado. Aqui a área realmente visível vira variáveis
 * CSS (--kb e --vvh) e o atributo data-kb no <html>, usados pela regra `.sheet` do globals.css.
 */
export const KeyboardInset = () => {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const root = document.documentElement;

    const sync = () => {
      const inset = Math.round(window.innerHeight - viewport.height - viewport.offsetTop);

      if (inset < KEYBOARD_MIN_HEIGHT) {
        root.removeAttribute("data-kb");
        root.style.removeProperty("--kb");
        root.style.removeProperty("--vvh");
        return;
      }

      root.setAttribute("data-kb", "");
      root.style.setProperty("--kb", `${inset}px`);
      root.style.setProperty("--vvh", `${Math.round(viewport.height)}px`);
    };

    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);

    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, []);

  return null;
};
