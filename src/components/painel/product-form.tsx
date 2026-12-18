"use client";

import { ImagePlus, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState, type ChangeEvent } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { store, type Product } from "@/data/store";
import { saveProduct } from "@/lib/catalog-store";
import { formatPriceInput, parsePrice } from "@/lib/format";
import { resizeImage } from "@/lib/image";
import {
  forgetColor,
  forgetSize,
  isSameOption,
  rememberOptions,
  sortSizes,
  useSavedOptions,
} from "@/lib/options-store";
import { ProductMedia } from "../product-media";
import { Select } from "../ui/select";

type ProductFormProps = {
  /** Peça em edição; sem ela, o formulário cadastra uma nova. */
  product?: Product;
  /** Chamado depois de salvar, com a mensagem a mostrar no painel. */
  onSaved: (message: string) => void;
  onCancel: () => void;
  /** Avisa o painel se há algo preenchido e ainda não salvo. */
  onDirtyChange: (dirty: boolean) => void;
};

type FormValues = {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  tag: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
};

const categoryOptions = store.categories.map(({ id, name }) => ({ value: id, label: name }));

const fieldClass =
  "mt-2 w-full rounded-xl border border-field bg-page px-4 py-3 text-[16px] placeholder:text-ink-soft focus-visible:border-accent focus-visible:outline-none aria-invalid:border-red-500";
const errorClass = "mt-1.5 text-[13px] font-medium text-red-600 dark:text-red-400";

export const ProductForm = ({ product, onSaved, onCancel, onDirtyChange }: ProductFormProps) => {
  const [image, setImage] = useState(product?.image);
  const [imageError, setImageError] = useState("");
  const [saveError, setSaveError] = useState("");

  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      price: product ? formatPriceInput(product.price) : "",
      categoryId: product?.categoryId ?? store.categories[0].id,
      tag: product?.tag ?? "",
      sizes: product?.sizes ?? [],
      colors: product?.colors ?? [{ name: "", hex: "#1d1d1f" }],
    },
  });
  const colorFields = useFieldArray({ control, name: "colors" });
  const formColors = useWatch({ control, name: "colors" });
  const previewColor = formColors[0]?.hex;

  const saved = useSavedOptions();
  // Tamanhos criados neste cadastro: entram na lista salva da loja quando a peça é gravada.
  const [addedSizes, setAddedSizes] = useState<string[]>([]);
  const [newSize, setNewSize] = useState("");
  const [managingSizes, setManagingSizes] = useState(false);
  const [managingColors, setManagingColors] = useState(false);

  const sizeChoices = [...saved.sizes, ...(product?.sizes ?? []), ...addedSizes].filter(
    (size, index, all) => all.findIndex((other) => isSameOption(other, size)) === index,
  );
  // Cores salvas que ainda não estão nesta peça.
  const colorSuggestions = saved.colors.filter(
    (color) => !formColors.some((used) => isSameOption(used.name, color.name)),
  );

  const addSize = () => {
    const size = newSize.trim();
    if (!size) return;

    // Já existe (mesmo escrito com outra caixa): só marca o que está na lista.
    const existing = sizeChoices.find((choice) => isSameOption(choice, size));
    if (!existing) setAddedSizes((current) => [...current, size]);

    const checked = getValues("sizes");
    const value = existing ?? size;
    if (!checked.includes(value)) {
      setValue("sizes", [...checked, value], { shouldDirty: true, shouldValidate: true });
    }
    setNewSize("");
  };

  const removeSize = (size: string) => {
    forgetSize(size);
    setAddedSizes((current) => current.filter((added) => !isSameOption(added, size)));
    setValue(
      "sizes",
      getValues("sizes").filter((checked) => !isSameOption(checked, size)),
      { shouldDirty: true },
    );
  };

  const applySavedColor = (color: { name: string; hex: string }) => {
    // Primeira linha ainda em branco: preenche ela em vez de criar outra.
    const first = getValues("colors.0");
    if (colorFields.fields.length === 1 && first.name.trim() === "") colorFields.update(0, color);
    else colorFields.append(color);
  };

  const dirty = isDirty || image !== product?.image;
  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);

  const handleImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setImage(await resizeImage(file));
      setImageError("");
    } catch {
      setImageError("Não consegui ler essa imagem. Tente um arquivo JPG ou PNG.");
    }
  };

  const onSubmit = (values: FormValues) => {
    const sizes = sortSizes(
      sizeChoices.filter((size) => values.sizes.includes(size)),
      saved.sizes,
    );
    const colors = values.colors.map(({ name, hex }) => ({ name: name.trim(), hex }));

    const stored = saveProduct({
      id: product?.id ?? crypto.randomUUID(),
      name: values.name.trim(),
      description: values.description.trim(),
      price: parsePrice(values.price) ?? 0,
      categoryId: values.categoryId,
      sizes,
      colors,
      tag: values.tag.trim() || undefined,
      image,
      // O desenho de exemplo só continua enquanto a peça não ganha foto.
      art: image ? undefined : product?.art,
      soldOut: product?.soldOut,
    });

    if (!stored) {
      setSaveError("Não deu para salvar: o navegador ficou sem espaço para fotos nesta demonstração. Remova a foto de alguma peça e tente de novo.");
      return;
    }
    // Tamanhos e cores novos ficam guardados para os próximos cadastros.
    rememberOptions(sizes, colors);
    onSaved(product ? "Alterações salvas." : "Peça cadastrada.");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      <div className="flex items-center gap-4">
        <div className="size-24 shrink-0 overflow-hidden rounded-2xl bg-media">
          <ProductMedia
            product={{ name: "Prévia da peça", image, art: product?.art, colors: [] }}
            colorHex={previewColor}
          />
        </div>
        <div className="min-w-0">
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-surface px-4 text-[15px] font-medium transition-colors hover:bg-line/60 has-focus-visible:outline-2 has-focus-visible:outline-accent">
            <ImagePlus className="size-[18px]" aria-hidden="true" />
            {image ? "Trocar foto" : "Enviar foto"}
            <input type="file" accept="image/*" onChange={handleImage} className="sr-only" />
          </label>
          {image && (
            <button
              type="button"
              onClick={() => setImage(undefined)}
              className="ml-1 h-11 cursor-pointer px-3 text-[15px] font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
            >
              Remover
            </button>
          )}
          <p className="mt-1.5 text-[13px] leading-snug text-ink-soft">
            Use foto na vertical, de 1080 × 1350 px (proporção 4:5, a mesma do post do Instagram).
          </p>
          {imageError && <p className={errorClass}>{imageError}</p>}
        </div>
      </div>

      <label className="block text-[15px] font-medium">
        Nome da peça
        <input
          type="text"
          placeholder="Ex.: Camisa de linho"
          aria-invalid={errors.name ? "true" : undefined}
          className={fieldClass}
          {...register("name", { validate: (value) => value.trim() !== "" || "Informe o nome da peça." })}
        />
        {errors.name && <span className={`block ${errorClass}`}>{errors.name.message}</span>}
      </label>

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-[15px] font-medium">
          Preço (R$)
          <input
            type="text"
            inputMode="decimal"
            placeholder="129,90"
            aria-invalid={errors.price ? "true" : undefined}
            className={fieldClass}
            {...register("price", {
              validate: (value) => (parsePrice(value) ?? 0) > 0 || "Informe o preço, como 129,90.",
            })}
          />
          {errors.price && <span className={`block ${errorClass}`}>{errors.price.message}</span>}
        </label>

        <div className="text-[15px] font-medium">
          <span id="campo-categoria">Categoria</span>
          <Controller
            control={control}
            name="categoryId"
            render={({ field }) => (
              <Select
                labelledBy="campo-categoria"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={categoryOptions}
                searchPlaceholder="Buscar categoria"
              />
            )}
          />
        </div>
      </div>

      <label className="block text-[15px] font-medium">
        Descrição
        <textarea
          rows={2}
          placeholder="Tecido, modelagem e o que mais ajudar o cliente a escolher"
          className={`${fieldClass} resize-none`}
          {...register("description")}
        />
      </label>

      <fieldset>
        <div className="flex items-center justify-between gap-3">
          <legend className="float-left text-[15px] font-medium">Tamanhos disponíveis</legend>
          <button
            type="button"
            onClick={() => setManagingSizes((current) => !current)}
            aria-pressed={managingSizes}
            className="-my-2 h-11 cursor-pointer rounded-full px-3 text-[14px] font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
          >
            {managingSizes ? "Concluir" : "Editar lista"}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {sizeChoices.map((size) =>
            managingSizes ? (
              // Editando a lista: tocar tira o tamanho das opções salvas (as peças já cadastradas não mudam).
              <button
                key={size}
                type="button"
                onClick={() => removeSize(size)}
                aria-label={`Remover o tamanho ${size} da lista`}
                className="flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-dashed border-field pr-2.5 pl-3.5 text-[15px] font-medium transition-colors hover:bg-surface"
              >
                {size}
                <X className="size-4 text-ink-soft" aria-hidden="true" />
              </button>
            ) : (
              <label
                key={size}
                className="flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-field px-3.5 text-[15px] font-medium transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="checkbox"
                  value={size}
                  className="sr-only"
                  {...register("sizes", { validate: (value) => value.length > 0 || "Marque pelo menos um tamanho." })}
                />
                {size}
              </label>
            ),
          )}
        </div>
        {errors.sizes && <p className={errorClass}>{errors.sizes.message}</p>}

        <div className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={newSize}
            onChange={(event) => setNewSize(event.target.value)}
            onKeyDown={(event) => {
              // Enter aqui cria o tamanho, em vez de enviar o formulário inteiro.
              if (event.key !== "Enter") return;
              event.preventDefault();
              addSize();
            }}
            placeholder="Outro tamanho, ex.: 3, RN, 6-9 meses"
            aria-label="Novo tamanho"
            maxLength={12}
            enterKeyHint="done"
            className={`${fieldClass} mt-0`}
          />
          <button
            type="button"
            onClick={addSize}
            disabled={newSize.trim() === ""}
            className="flex h-12 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-field px-4 text-[15px] font-medium transition-colors hover:bg-surface disabled:cursor-default disabled:opacity-50"
          >
            <Plus className="size-[18px]" aria-hidden="true" />
            Adicionar
          </button>
        </div>
        <p className="mt-1.5 text-[13px] leading-snug text-ink-soft">
          Tamanho novo fica salvo na lista para os próximos cadastros.
        </p>
      </fieldset>

      <fieldset>
        <legend className="text-[15px] font-medium">Cores</legend>
        <ul className="mt-3 grid gap-2">
          {colorFields.fields.map((field, index) => (
            <li key={field.id}>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label={`Tom da cor ${index + 1}`}
                  className="color-dot size-11 shrink-0 cursor-pointer rounded-full"
                  {...register(`colors.${index}.hex`)}
                />
                <input
                  type="text"
                  placeholder="Nome da cor, ex.: Azul-claro"
                  aria-label={`Nome da cor ${index + 1}`}
                  aria-invalid={errors.colors?.[index]?.name ? "true" : undefined}
                  className={`${fieldClass} mt-0`}
                  {...register(`colors.${index}.name`, {
                    validate: (value) => value.trim() !== "" || "Dê um nome para a cor.",
                  })}
                />
                {colorFields.fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => colorFields.remove(index)}
                    aria-label={`Remover cor ${index + 1}`}
                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface hover:text-ink"
                  >
                    <Trash2 className="size-[18px]" aria-hidden="true" />
                  </button>
                )}
              </div>
              {errors.colors?.[index]?.name && <p className={errorClass}>{errors.colors[index].name.message}</p>}
            </li>
          ))}
        </ul>
        {colorSuggestions.length > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-ink-soft">Cores já usadas na loja</p>
              <button
                type="button"
                onClick={() => setManagingColors((current) => !current)}
                aria-pressed={managingColors}
                className="-my-2 h-11 cursor-pointer rounded-full px-3 text-[14px] font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
              >
                {managingColors ? "Concluir" : "Editar lista"}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {colorSuggestions.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => (managingColors ? forgetColor(color.name) : applySavedColor(color))}
                  aria-label={
                    managingColors ? `Remover a cor ${color.name} da lista` : `Usar a cor ${color.name} nesta peça`
                  }
                  className={`flex h-11 cursor-pointer items-center gap-2 rounded-full border pr-3.5 pl-2 text-[15px] font-medium transition-colors hover:bg-surface ${
                    managingColors ? "border-dashed border-field" : "border-field"
                  }`}
                >
                  <span
                    className="size-6 shrink-0 rounded-full border border-field/60"
                    style={{ backgroundColor: color.hex }}
                    aria-hidden="true"
                  />
                  {color.name}
                  {managingColors && <X className="size-4 text-ink-soft" aria-hidden="true" />}
                </button>
              ))}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => colorFields.append({ name: "", hex: "#8e8e93" })}
          className="mt-2 inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[15px] font-medium text-ink-soft transition-colors hover:bg-surface hover:text-ink"
        >
          <Plus className="size-[18px]" aria-hidden="true" />
          Criar outra cor
        </button>
      </fieldset>

      <label className="block text-[15px] font-medium">
        Selo <span className="font-normal text-ink-soft">(opcional)</span>
        <input type="text" placeholder="Novo, Mais vendida, Últimas peças" maxLength={24} className={fieldClass} {...register("tag")} />
      </label>

      {saveError && <p className={errorClass}>{saveError}</p>}

      {/* Preso ao rodapé da área rolável: salvar e cancelar ficam à vista mesmo com o teclado aberto. */}
      <div className="sticky -bottom-5 z-10 -mx-5 -mb-5 flex gap-2 border-t border-line bg-page px-5 py-3 sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="h-12 flex-1 cursor-pointer rounded-full px-6 text-[16px] font-medium text-ink-soft sm:flex-none transition-colors hover:bg-surface hover:text-ink"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 flex-[2] cursor-pointer rounded-full bg-accent px-7 sm:flex-none text-[16px] font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {product ? "Salvar alterações" : "Cadastrar peça"}
        </button>
      </div>
    </form>
  );
};
