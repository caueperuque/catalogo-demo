import type { Product } from "@/data/store";
import { formatPrice } from "@/lib/format";
import { ProductMedia } from "./product-media";

type ProductCardProps = {
  product: Product;
  onOpen: (product: Product) => void;
};

/**
 * Cartão da vitrine. O botão fica só no nome e é esticado sobre o cartão inteiro (after:inset-0):
 * a área de toque é o cartão todo, e o HTML continua válido, com o nome como título.
 */
export const ProductCard = ({ product, onOpen }: ProductCardProps) => (
  <li className="group relative">
    <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-media">
      <div className={`size-full transition-transform duration-300 group-hover:scale-[1.03] ${product.soldOut ? "opacity-45" : ""}`}>
        <ProductMedia product={product} />
      </div>
      {product.soldOut ? (
        <span className="absolute top-3 left-3 rounded-full bg-page px-2.5 py-1 text-xs font-medium text-ink-soft">
          Esgotado
        </span>
      ) : (
        product.tag && (
          <span className="absolute top-3 left-3 rounded-full bg-page px-2.5 py-1 text-xs font-medium">{product.tag}</span>
        )
      )}
    </div>

    <h3 className="mt-3 text-[15px] leading-snug font-medium">
      <button
        type="button"
        onClick={() => onOpen(product)}
        className="line-clamp-2 cursor-pointer text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
      >
        {product.name}
      </button>
    </h3>
    <p className="mt-0.5 text-[15px] text-ink-soft tabular-nums">{formatPrice(product.price)}</p>

    {product.colors.length > 0 && (
      <ul className="mt-2 flex items-center gap-1.5" aria-label={`Cores: ${product.colors.map(({ name }) => name).join(", ")}`}>
        {product.colors.slice(0, 5).map(({ name, hex }) => (
          <li key={name} className="size-3.5 rounded-full border border-field" style={{ backgroundColor: hex }} />
        ))}
        {product.colors.length > 5 && <li className="text-xs text-ink-soft">+{product.colors.length - 5}</li>}
      </ul>
    )}
  </li>
);
