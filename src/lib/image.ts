const MAX_SIDE = 900;
const JPEG_QUALITY = 0.82;

/**
 * Reduz a foto escolhida no painel e devolve como data URL.
 * Fotos de celular passam de 3 MB; reduzidas ficam por volta de 100 KB,
 * o que cabe no armazenamento do navegador usado pela demonstração.
 */
export const resizeImage = async (file: File): Promise<string> => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Não foi possível preparar a imagem.");

  // Fundo branco para PNG com transparência não virar preto ao converter em JPEG.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
};
