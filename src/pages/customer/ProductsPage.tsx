import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { getCategories } from '../../api/categories.api';
import { getProducts, getProductsByCategory } from '../../api/products.api';
import { Button } from '../../components/common/Button';
import { QueryState } from '../../components/common/QueryState';
import { Empty, PageHeader } from '../../components/common/ui';
import { ProductGrid } from '../../components/products/ProductCard';
import { salePrice } from '../../utils/format';

const PAGE_SIZE = 12;
const sorts = {
  newest: 'Newest',
  priceAsc: 'Price: low to high',
  priceDesc: 'Price: high to low',
  name: 'Name',
};

export function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const category = Number(params.get('category')) || 0;
  const search = params.get('q') ?? '';
  const sort = (params.get('sort') ?? 'newest') as keyof typeof sorts;
  const inStock = params.get('stock') === '1';
  const page = Number(params.get('page')) || 1;

  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });
  const products = useQuery({
    queryKey: category ? ['products', 'category', category] : ['products'],
    queryFn: () => (category ? getProductsByCategory(category) : getProducts()),
  });

  const set = (key: string, value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value); else next.delete(key);
      if (key !== 'page') next.delete('page');
      return next;
    }, { replace: true });

  const control = 'h-10 rounded-lg border border-line bg-surface px-3 text-sm';

  return (
    <>
      <PageHeader title="Products" />
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <input type="search" aria-label="Search products" placeholder="Search products" value={search}
          onChange={(e) => set('q', e.target.value)} className={`${control} min-w-48 flex-1`} />
        <select aria-label="Category" value={category || ''} onChange={(e) => set('category', e.target.value)} className={control}>
          <option value="">All categories</option>
          {categories.data?.filter((c) => c.IsActive).map((c) => <option key={c.Id} value={c.Id}>{c.Name}</option>)}
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => set('sort', e.target.value)} className={control}>
          {Object.entries(sorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={inStock} onChange={(e) => set('stock', e.target.checked ? '1' : '')} />
          In stock only
        </label>
      </div>
      <QueryState query={products}>
        {(all) => {
          const term = search.trim().toLowerCase();
          const list = all
            .filter((p) => p.IsAvailable && (!inStock || p.StockQuantity > 0))
            .filter((p) => !term || `${p.Name} ${p.Description}`.toLowerCase().includes(term))
            .sort((a, b) =>
              sort === 'priceAsc' ? salePrice(a) - salePrice(b)
                : sort === 'priceDesc' ? salePrice(b) - salePrice(a)
                : sort === 'name' ? a.Name.localeCompare(b.Name)
                : b.Id - a.Id);
          const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
          const current = Math.min(page, pages);
          if (!list.length) return <Empty>No products match your filters.</Empty>;
          return (
            <>
              <ProductGrid products={list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)} />
              {pages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-4 text-sm">
                  <Button variant="secondary" disabled={current === 1} onClick={() => set('page', String(current - 1))}>Previous</Button>
                  <span className="text-muted">Page {current} of {pages}</span>
                  <Button variant="secondary" disabled={current === pages} onClick={() => set('page', String(current + 1))}>Next</Button>
                </div>
              )}
            </>
          );
        }}
      </QueryState>
    </>
  );
}
