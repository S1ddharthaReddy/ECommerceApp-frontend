import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getCategories } from '../../api/categories.api';
import { getProducts } from '../../api/products.api';
import { buttonClass } from '../../components/common/button-styles';
import { QueryState } from '../../components/common/QueryState';
import { Empty } from '../../components/common/ui';
import { ProductGrid } from '../../components/products/ProductCard';
import { useAuth } from '../../hooks/useAuth';

function Storefront() {
  const products = useQuery({ queryKey: ['products'], queryFn: getProducts });
  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });
  return (
    <div className="space-y-10">
      <nav aria-label="Categories" className="flex flex-wrap gap-2">
        {categories.data?.filter((c) => c.IsActive).map((c) => (
          <Link key={c.Id} to={`/products?category=${c.Id}`} className={buttonClass('secondary')}>{c.Name}</Link>
        ))}
      </nav>
      <QueryState query={products}>
        {(all) => {
          // Newest by ID; the API has no "featured" concept.
          const latest = all.filter((p) => p.IsAvailable).sort((a, b) => b.Id - a.Id).slice(0, 8);
          return latest.length ? <ProductGrid products={latest} /> : <Empty>No products are available yet.</Empty>;
        }}
      </QueryState>
    </div>
  );
}

export function HomePage() {
  const { session } = useAuth();
  return (
    <>
      <section className="max-w-xl pt-4 pb-10 sm:pt-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {session ? `Welcome, ${session.customerName}` : 'Welcome to the store'}
        </h1>
        <p className="mt-3 text-muted">{session ? 'Recently added products.' : 'Sign in or create an account to browse the catalogue.'}</p>
        <div className="mt-6 flex gap-3">
          {session ? (
            <Link to="/products" className={buttonClass()}>Browse all products</Link>
          ) : (
            <>
              <Link to="/register" className={buttonClass()}>Create account</Link>
              <Link to="/login" className={buttonClass('secondary')}>Sign in</Link>
            </>
          )}
        </div>
      </section>
      {session && <Storefront />}
    </>
  );
}
