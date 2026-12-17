"use client";

import { useEffect } from "react";

// Abaixo disso é a barra do navegador recolhendo ou zoom, não teclado.
const KEYBOARD_MIN_HEIGHT = 120;
// Tempo que o teclado do celular leva para subir.
const KEYBOARD_ANIMATION = 450;
// Intervalo em que o foco fica "em ninguém" ao trocar de um campo para outro.
const FIELD_SWITCH_GRACE = 80;

const KEYBOARD_HEIGHT_KEY = "catalogo:area-com-teclado";

const readKeyboardHeight = () => {
  try {
    const [width, height] = (localStorage.getItem(KEYBOARD_HEIGHT_KEY) ?? "").split("x").map(Number);
    // Só vale para a mesma largura de tela (aparelho deitado tem outro teclado).
    return width === window.innerWidth && height > 0 ? height : 0;
  } catch {
    return 0;
  }
};

const saveKeyboardHeight = (height: number) => {
  try {
    localStorage.setItem(KEYBOARD_HEIGHT_KEY, `${window.innerWidth}x${Math.round(height)}`);
  } catch {
    // Sem armazenamento (aba privada): a altura vale só para esta visita.
  }
};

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
 *    do globals.css usa isso para o conteúdo do diálogo caber no espaço acima do teclado.
 * 2. Rolagem: com um diálogo aberto a página de trás não rola (data-locked), nem quando o
 *    dedo chega ao fim da lista do diálogo.
 * 3. Abertura: todo diálogo abre com a rolagem no topo.
 */
export const SheetGuard = () => {
  useEffect(() => {
    const root = document.documentElement;
    const viewport = window.visualViewport;
    let frame = 0;
    let blurTimer = 0;
    // Guardada entre visitas: assim o primeiro toque em um campo já acerta o formato.
    let keyboardHeight = readKeyboardHeight();
    let predictedUntil = 0;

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

    const enterKeyboardMode = (top: number, height: number) => {
      const opening = !root.hasAttribute("data-kb");
      root.setAttribute("data-kb", "");
      root.style.setProperty("--vvt", `${Math.round(top)}px`);
      root.style.setProperty("--vvh", `${Math.round(height)}px`);
      if (opening) requestAnimationFrame(revealFocusedField);
    };

    const exitKeyboardMode = () => {
      root.removeAttribute("data-kb");
      root.style.removeProperty("--vvt");
      root.style.removeProperty("--vvh");
    };

    const keyboardInset = () => (viewport ? root.clientHeight - viewport.height : 0);

    const applyViewport = () => {
      if (!viewport) return;

      if (keyboardInset() >= KEYBOARD_MIN_HEIGHT) {
        if (keyboardHeight !== viewport.height) {
          keyboardHeight = viewport.height;
          saveKeyboardHeight(keyboardHeight);
        }
        enterKeyboardMode(viewport.offsetTop, viewport.height);
        return;
      }

      // Logo depois de um toque em campo o teclado ainda está subindo: o iOS só avisa no fim.
      if (performance.now() < predictedUntil) return;
      exitKeyboardMode();
    };

    const scheduleViewport = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(applyViewport);
    };

    const isSheetField = (element: Element | null): element is HTMLElement =>
      element instanceof HTMLElement &&
      element.matches("input:not([type='file'], [type='checkbox'], [type='radio'], [type='color']), textarea") &&
      Boolean(openSheet()?.contains(element));

    // O iOS só informa o tamanho novo da tela quando o teclado termina de subir ou descer; até
    // lá o diálogo ficaria no formato errado e "pularia". Por isso o formato muda já no foco:
    // ao entrar em um campo, usa a altura que o teclado teve da última vez; ao sair de todos,
    // volta ao normal enquanto o teclado ainda desce.
    const handleFocusIn = (event: FocusEvent) => {
      window.clearTimeout(blurTimer);
      if (!isSheetField(event.target as Element | null)) return;

      if (root.hasAttribute("data-kb")) {
        requestAnimationFrame(revealFocusedField);
        return;
      }

      if (!viewport || !keyboardHeight || !window.matchMedia("(pointer: coarse)").matches) return;

      predictedUntil = performance.now() + KEYBOARD_ANIMATION;
      enterKeyboardMode(viewport.offsetTop, keyboardHeight);
      // Teclado que não veio (teclado físico, por exemplo): desfaz a previsão.
      window.setTimeout(applyViewport, KEYBOARD_ANIMATION + 50);
    };

    const handleFocusOut = () => {
      window.clearTimeout(blurTimer);
      // Ao trocar de campo o foco some por um instante; só sai se nenhum campo assumir.
      blurTimer = window.setTimeout(() => {
        if (isSheetField(document.activeElement)) return;
        predictedUntil = 0;
        exitKeyboardMode();
      }, FIELD_SWITCH_GRACE);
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
    document.addEventListener("focusout", handleFocusOut);
    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      observer.disconnect();
      window.clearTimeout(blurTimer);
      cancelAnimationFrame(frame);
      viewport?.removeEventListener("resize", scheduleViewport);
      viewport?.removeEventListener("scroll", scheduleViewport);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  return null;
};
