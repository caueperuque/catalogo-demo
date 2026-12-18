import "server-only";
import { AwsClient } from "aws4fetch";

const MAX_BYTES = 700_000;
const JPEG_PREFIX = "data:image/jpeg;base64,";

/**
 * Recebe a foto já reduzida pelo painel (JPEG em data URL) e devolve o endereço público dela.
 * Em produção grava no Cloudflare R2. Sem as variáveis do R2, e só fora de produção,
 * devolve a própria data URL, que fica no banco local.
 */
export const storePhoto = async (slug: string, productId: string, dataUrl: string) => {
  if (!dataUrl.startsWith(JPEG_PREFIX)) throw new Error("Formato de foto não aceito.");
  const bytes = Buffer.from(dataUrl.slice(JPEG_PREFIX.length), "base64");
  // Todo JPEG começa com FF D8: barra arquivo de outro tipo com o rótulo trocado.
  if (bytes.length === 0 || bytes.length > MAX_BYTES || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw new Error("Foto inválida ou grande demais.");
  }

  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !R2_PUBLIC_URL) {
    if (process.env.NODE_ENV === "production" && !process.env.CATALOGO_BANCO_LOCAL) {
      throw new Error("As variáveis do R2 não estão configuradas.");
    }
    return dataUrl;
  }

  // Nome novo a cada envio: a foto pode ficar em cache para sempre e trocar a foto troca o endereço.
  const key = `${slug}/${productId}-${Date.now().toString(36)}.jpg`;
  const client = new AwsClient({
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    service: "s3",
    region: "auto",
  });
  const response = await client.fetch(`https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${key}`, {
    method: "PUT",
    body: bytes,
    headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=31536000, immutable" },
  });
  if (!response.ok) throw new Error(`O R2 recusou a foto (${response.status}).`);

  return `${R2_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
};
