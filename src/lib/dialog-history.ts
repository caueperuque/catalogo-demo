/**
 * Liga as janelas da loja (peça e sacola) ao botão voltar do celular.
 * Sem isso, o gesto de voltar no Android sai do site em vez de fechar a janela aberta.
 *
 * Abrir registra uma entrada no histórico; voltar fecha a janela; fechar pela tela
 * desfaz a entrada, para o histórico não acumular.
 */

type DialogState = { dialog?: string } | null;

const currentKey = () => (window.history.state as DialogState)?.dialog;

export const openWithHistory = (dialog: HTMLDialogElement | null, key: string) => {
  if (!dialog || dialog.open) return;
  dialog.showModal();

  // Trocando uma janela pela outra (peça → sacola), reaproveita a mesma entrada.
  if (currentKey()) window.history.replaceState({ dialog: key }, "", window.location.href);
  else window.history.pushState({ dialog: key }, "", window.location.href);
};

/** Chamado quando a janela fecha pela tela (X, Esc, fundo): tira a entrada que ela criou. */
export const releaseHistory = (key: string) => {
  if (currentKey() === key) window.history.back();
};
