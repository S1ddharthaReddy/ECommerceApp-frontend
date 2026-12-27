import { Link } from 'react-router-dom';
import type { Product } from '../../types/models';
import { Price } from './Price';
import { ProductImage } from './ProductImage';

export const ProductGrid = ({ products }: { products: Product[] }) => (
  <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
    {products.map((p) => (
      <li key={p.Id}>
        <Link to={`/products/${p.Id}`} className="group block">
          <ProductImage src={p.ImageUrl} alt={p.Name} className="aspect-square w-full rounded-xl border border-line transition-opacity group-hover:opacity-90" />
          <p className="mt-3 text-sm group-hover:underline">{p.Name}</p>
          <Price product={p} />
          {p.StockQuantity === 0 && <p className="text-xs text-danger">Out of stock</p>}
        </Link>
      </li>
    ))}
  </ul>
);
