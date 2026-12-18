/** Endereço de loja que não existe: página neutra, sem o nome de nenhuma loja. */
export default function ShopNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center px-6">
      <p className="text-[15px] font-medium text-ink-soft">Catálogo</p>
      <h1 className="display mt-2 text-[40px]">Loja não encontrada.</h1>
      <p className="mt-4 text-[17px] leading-snug text-ink-soft">
        Confira se o endereço foi digitado por inteiro. Se você recebeu este link de uma loja, peça para ela enviar de
        novo.
      </p>
    </main>
  );
}
