import type { Product } from "@/data/store";
import { formatPrice } from "@/lib/format";
import { ProductMedia } from "./product-media";

type ProductCardProps = {
  product: Product;
  onOpen: (product: Product) => void;
};

export const ProductCard = ({ product, onOpen }: ProductCardProps) => (
  <li>
    <button type="button" onClick={() => onOpen(product)} className="group block w-full cursor-pointer text-left">
      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-surface">
        <div className={`size-full transition-transform duration-300 group-hover:scale-[1.03] ${product.soldOut ? "opacity-45" : ""}`}>
          <ProductMedia product={product} />
        </div>
        {product.soldOut ? (
          <span className="absolute top-3 left-3 rounded-full bg-page px-2.5 py-1 text-xs font-medium text-ink-soft">
            Esgotado
          </span>
        ) : (
          product.tag && (
            <span className="absolute top-3 left-3 rounded-full bg-page px-2.5 py-1 text-xs font-medium">
              {product.tag}
            </span>
          )
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-medium">{product.name}</h3>
          <p className="mt-0.5 text-[15px] text-ink-soft tabular-nums">{formatPrice(product.price)}</p>
        </div>
        <ul className="mt-1.5 flex shrink-0 gap-1" aria-label={`Cores: ${product.colors.map(({ name }) => name).join(", ")}`}>
          {product.colors.slice(0, 4).map(({ name, hex }) => (
            <li key={name} className="size-3 rounded-full border border-line" style={{ backgroundColor: hex }} />
          ))}
        </ul>
      </div>
    </button>
  </li>
);
