import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { getCategories } from '../../api/categories.api';
import { createProduct, deleteProduct, getProducts, updateProduct, updateProductStatus } from '../../api/products.api';
import { SearchBox } from '../../components/admin/SearchBox';
import { matches } from '../../utils/search';
import { Button } from '../../components/common/Button';
import { ConfirmButton } from '../../components/common/ConfirmButton';
import { Modal } from '../../components/common/Modal';
import { QueryState } from '../../components/common/QueryState';
import { Badge, PageHeader, Table } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { productSchema } from '../../components/forms/schemas';
import { ProductImage } from '../../components/products/ProductImage';
import { useAction } from '../../hooks/useAction';
import type { Product, ProductInput } from '../../types/models';
import { formatMoney } from '../../utils/format';

export function AdminProductsPage() {
  const [term, setTerm] = useState('');
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const products = useQuery({ queryKey: ['products'], queryFn: getProducts });
  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });
  const save = useAction(
    (v: ProductInput): Promise<unknown> => editing && editing !== 'new' ? updateProduct({ ...v, Id: editing.Id }) : createProduct(v),
    'Product saved', () => setEditing(null));
  const toggle = useAction(updateProductStatus, 'Availability updated');
  const remove = useAction(deleteProduct, 'Product removed from sale');

  const options = categories.data?.filter((c) => c.IsActive || (editing !== 'new' && editing?.CategoryId === c.Id))
    .map((c) => ({ value: c.Id, label: c.Name })) ?? [];

  return (
    <>
      <PageHeader title="Products">
        <Button disabled={!categories.data?.length} onClick={() => setEditing('new')}>Add product</Button>
      </PageHeader>
      <div className="mb-4"><SearchBox label="Search products" value={term} onChange={setTerm} /></div>
      <QueryState query={products}>
        {(list) => (
          <Table head={['Product', 'Price', 'Discount', 'Stock', 'Status', 'Actions']} empty="No products found."
            rows={list.filter((p) => matches(term, p.Name, p.Id)).map((p) => ({
              key: p.Id,
              cells: [
                <span className="flex min-w-48 items-center gap-3"><ProductImage src={p.ImageUrl} alt={p.Name} className="size-10 rounded-lg" />{p.Name}</span>,
                formatMoney(p.Price), `${p.DiscountPercentage}%`, p.StockQuantity,
                <Badge value={p.IsAvailable ? 'Active' : 'Unavailable'} />,
                <span className="flex gap-2">
                  <Button variant="secondary" onClick={() => setEditing(p)}>Edit</Button>
                  <Button variant="secondary" onClick={() => toggle.mutate({ ProductId: p.Id, IsAvailable: !p.IsAvailable })}>{p.IsAvailable ? 'Disable' : 'Enable'}</Button>
                  <ConfirmButton label="Delete" message={`Remove ${p.Name} from sale? The API marks it unavailable.`} onConfirm={() => remove.mutate(p.Id)} />
                </span>,
              ],
            }))} />
        )}
      </QueryState>
      {editing && (
        <Modal title={editing === 'new' ? 'Add product' : 'Edit product'} onClose={() => setEditing(null)}>
          <SchemaForm schema={productSchema} submitLabel="Save product" pending={save.isPending} onSubmit={(v) => save.mutate(v)}
            defaults={editing === 'new' ? { CategoryId: options[0]?.value, DiscountPercentage: 0 } : editing}
            fields={[
              { name: 'Name', label: 'Name' },
              { name: 'Description', label: 'Description', type: 'textarea' },
              { name: 'Price', label: 'Price', type: 'number' },
              { name: 'DiscountPercentage', label: 'Discount %', type: 'number' },
              { name: 'StockQuantity', label: 'Stock quantity', type: 'number' },
              { name: 'CategoryId', label: 'Category', type: 'select', options },
              { name: 'ImageUrl', label: 'Image URL', type: 'url' },
            ]} />
        </Modal>
      )}
    </>
  );
}
