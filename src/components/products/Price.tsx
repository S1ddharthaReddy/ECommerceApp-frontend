import type { Product } from '../../types/models';
import { formatMoney, salePrice } from '../../utils/format';

export const Price = ({ product }: { product: Product }) => (
  <span className="flex flex-wrap items-baseline gap-2">
    <span className="font-medium">{formatMoney(salePrice(product))}</span>
    {product.DiscountPercentage > 0 && (
      <>
        <s className="text-sm text-muted">{formatMoney(product.Price)}</s>
        <span className="text-xs text-accent">{product.DiscountPercentage}% off</span>
      </>
    )}
  </span>
);
