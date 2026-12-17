"use client";

import { useEffect } from "react";

// Abaixo disso é a barra do navegador recolhendo ou zoom, não teclado.
const KEYBOARD_MIN_HEIGHT = 120;
// O teclado termina de fechar em etapas; esperar evita o diálogo pular entre um campo e outro.
const KEYBOARD_CLOSE_DELAY = 180;

const canScroll = (element: HTMLElement) => {
  const { overflowY } = getComputedStyle(element);
  return (overflowY === "auto" || overflowY === "scroll") && element.scrollHeight > element.clientHeight;
};

/** Área rolável mais próxima do toque, sem sair do diálogo. */
const findScrollArea = (target: EventTarget | null, dialog: HTMLElement) => {
  let element = target instanceof HTMLElement ? target : null;

  while (element && element !== dialog) {
    if (canScroll(element)) return element;
    element = element.parentElement;
  }

  return null;
};

/**
 * Comportamento dos diálogos `.sheet` no celular, em um lugar só:
 *
 * 1. Teclado: no iPhone ele cobre a página sem encolher a área de layout. A área realmente
 *    visível vira as variáveis --vvt e --vvh e o atributo data-kb no <html>; a regra `.sheet`
 *    do globals.css usa isso para o diálogo ocupar exatamente o espaço acima do teclado.
 * 2. Rolagem: com um diálogo aberto a página de trás não rola (data-locked), nem quando o
 *    dedo chega ao fim da lista do diálogo.
 * 3. Abertura: todo diálogo abre com a rolagem no topo.
 */
export const SheetGuard = () => {
  useEffect(() => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    let closeTimer = 0;
    let frame = 0;

    const openSheet = () => document.querySelector<HTMLElement>("dialog.sheet[open]");

    const revealFocusedField = () => {
      const field = document.activeElement;
      const sheet = openSheet();
      if (!(field instanceof HTMLElement) || !sheet?.contains(field)) return;
      if (!field.matches("input, textarea, [role='combobox']")) return;

      const area = findScrollArea(field.parentElement, sheet);
      if (!area) return;

      // Centraliza o campo na área rolável: longe do cabeçalho e dos botões presos no rodapé.
      const fieldBox = field.getBoundingClientRect();
      const areaBox = area.getBoundingClientRect();
      area.scrollTop += fieldBox.top + fieldBox.height / 2 - (areaBox.top + areaBox.height / 2);
    };

    const applyViewport = () => {
      if (!viewport) return;

      const inset = root.clientHeight - viewport.height;

      if (inset < KEYBOARD_MIN_HEIGHT) {
        if (!root.hasAttribute("data-kb") || closeTimer) return;
        closeTimer = window.setTimeout(() => {
          closeTimer = 0;
          if (root.clientHeight - viewport.height >= KEYBOARD_MIN_HEIGHT) return;
          root.removeAttribute("data-kb");
          root.style.removeProperty("--vvt");
          root.style.removeProperty("--vvh");
        }, KEYBOARD_CLOSE_DELAY);
        return;
      }

      window.clearTimeout(closeTimer);
      closeTimer = 0;

      const opening = !root.hasAttribute("data-kb");
      root.setAttribute("data-kb", "");
      root.style.setProperty("--vvt", `${Math.round(viewport.offsetTop)}px`);
      root.style.setProperty("--vvh", `${Math.round(viewport.height)}px`);
      if (opening) requestAnimationFrame(revealFocusedField);
    };

    const scheduleViewport = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(applyViewport);
    };

    // Trocar de campo com o teclado já aberto não muda a área visível: revela pelo foco.
    const handleFocusIn = () => {
      if (root.hasAttribute("data-kb")) requestAnimationFrame(revealFocusedField);
    };

    const syncLock = () => {
      const sheet = openSheet();
      const wasLocked = root.hasAttribute("data-locked");

      root.toggleAttribute("data-locked", Boolean(sheet));
      if (sheet && !wasLocked) {
        sheet.querySelectorAll<HTMLElement>("[data-sheet-scroll]").forEach((area) => {
          area.scrollTop = 0;
        });
      }
    };

    // O bloqueio por CSS não segura o iOS quando o dedo chega ao fim da lista do diálogo ou
    // arrasta uma parte que não rola (cabeçalho, rodapé): o gesto vaza para a página de trás.
    let startY = 0;
    const handleTouchStart = (event: TouchEvent) => {
      startY = event.touches[0]?.clientY ?? 0;
    };
    const handleTouchMove = (event: TouchEvent) => {
      const sheet = openSheet();
      if (!sheet || event.touches.length > 1 || !event.cancelable) return;

      const area = findScrollArea(event.target, sheet);
      if (!area) {
        event.preventDefault();
        return;
      }

      const movingDown = (event.touches[0]?.clientY ?? 0) > startY;
      const atTop = area.scrollTop <= 0;
      const atBottom = area.scrollTop + area.clientHeight >= area.scrollHeight - 1;
      if ((movingDown && atTop) || (!movingDown && atBottom)) event.preventDefault();
    };

    const observer = new MutationObserver(syncLock);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    syncLock();
    applyViewport();

    viewport?.addEventListener("resize", scheduleViewport);
    viewport?.addEventListener("scroll", scheduleViewport);
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      observer.disconnect();
      window.clearTimeout(closeTimer);
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", scheduleViewport);
      viewport?.removeEventListener("scroll", scheduleViewport);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  return null;
};
