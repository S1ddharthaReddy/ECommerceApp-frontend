import { useQuery } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { addToCart } from '../../api/cart.api';
import { deleteFeedback, getProductReviews, submitFeedback, updateFeedback } from '../../api/feedback.api';
import { getProductById } from '../../api/products.api';
import { Button } from '../../components/common/Button';
import { ConfirmButton } from '../../components/common/ConfirmButton';
import { Modal } from '../../components/common/Modal';
import { QueryState } from '../../components/common/QueryState';
import { Card, Empty } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { reviewFields, reviewSchema } from '../../components/forms/schemas';
import { Price } from '../../components/products/Price';
import { ProductImage } from '../../components/products/ProductImage';
import { useAction } from '../../hooks/useAction';
import { useAuth } from '../../hooks/useAuth';
import { formatDate } from '../../utils/format';

function Reviews({ productId }: { productId: number }) {
  const { session, isCustomer } = useAuth();
  const me = session!.customerId;
  const [editing, setEditing] = useState(false);
  const query = useQuery({ queryKey: ['reviews', productId], queryFn: () => getProductReviews(productId) });
  const mine = query.data?.Feedbacks.find((f) => f.CustomerId === me);
  const save = useAction(
    (v: { Rating: number; Comment: string }): Promise<unknown> => mine
      ? updateFeedback({ ...v, CustomerId: me, FeedbackId: mine.Id })
      : submitFeedback({ ...v, CustomerId: me, ProductId: productId }),
    'Review saved', () => setEditing(false));
  const remove = useAction((id: number) => deleteFeedback({ FeedbackId: id, CustomerId: me }), 'Review deleted');

  return (
    <section className="mt-14">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          Reviews
          {query.data && query.data.Feedbacks.length > 0 && (
            <span className="ml-3 text-sm font-normal text-muted">{query.data.AverageRating} out of 5 ({query.data.Feedbacks.length})</span>
          )}
        </h2>
        {isCustomer && query.data && (
          <Button variant="secondary" onClick={() => setEditing(true)}>{mine ? 'Edit your review' : 'Write a review'}</Button>
        )}
      </div>
      <QueryState query={query}>
        {({ Feedbacks }) => Feedbacks.length === 0 ? <Empty>No reviews yet.</Empty> : (
          <ul className="space-y-3">
            {Feedbacks.map((f) => (
              <li key={f.Id}>
                <Card>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium">{f.CustomerName}</span>
                    <span className="text-muted">{formatDate(f.CreatedAt)}</span>
                  </div>
                  <div className="my-2 flex" role="img" aria-label={`${f.Rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => <Star key={n} aria-hidden className={`size-4 ${n <= f.Rating ? 'fill-accent text-accent' : 'text-line'}`} />)}
                  </div>
                  <p className="text-sm">{f.Comment}</p>
                  {f.CustomerId === me && isCustomer && (
                    <div className="mt-3">
                      <ConfirmButton label="Delete review" message="This removes your review permanently." loading={remove.isPending} onConfirm={() => remove.mutate(f.Id)} />
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
      {editing && (
        <Modal title={mine ? 'Edit your review' : 'Write a review'} onClose={() => setEditing(false)}>
          <p className="mb-4 text-sm text-muted">Reviews are accepted once an order containing this product is delivered.</p>
          <SchemaForm schema={reviewSchema} fields={reviewFields} submitLabel="Save review" pending={save.isPending}
            defaults={{ Rating: mine?.Rating ?? 5, Comment: mine?.Comment ?? '' }} onSubmit={(v) => save.mutate(v)} />
        </Modal>
      )}
    </section>
  );
}

export function ProductDetailsPage() {
  const id = Number(useParams().id);
  const { session, isCustomer } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const query = useQuery({ queryKey: ['product', id], queryFn: () => getProductById(id) });
  const add = useAction(
    (q: number) => addToCart({ CustomerId: session!.customerId, ProductId: id, Quantity: q }), 'Added to cart');

  return (
    <>
      <Link to="/products" className="text-sm text-muted hover:text-ink">Back to products</Link>
      <div className="mt-4">
        <QueryState query={query}>
          {(p) => {
            const max = Math.min(100, p.StockQuantity);
            const canBuy = p.IsAvailable && max > 0;
            return (
              <div className="grid gap-8 md:grid-cols-2">
                <ProductImage src={p.ImageUrl} alt={p.Name} className="aspect-square w-full rounded-xl border border-line" />
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight">{p.Name}</h1>
                  <div className="mt-3 text-xl"><Price product={p} /></div>
                  <p className="mt-4 whitespace-pre-line text-muted">{p.Description}</p>
                  <p className={`mt-4 text-sm ${canBuy ? 'text-accent' : 'text-danger'}`}>
                    {!p.IsAvailable ? 'Currently unavailable' : max === 0 ? 'Out of stock' : `${p.StockQuantity} in stock`}
                  </p>
                  {isCustomer && canBuy && (
                    <form className="mt-6 flex items-end gap-3" onSubmit={(e) => { e.preventDefault(); add.mutate(quantity); }}>
                      <label className="text-sm">
                        Quantity
                        <input type="number" min={1} max={max} value={quantity}
                          onChange={(e) => setQuantity(Math.max(1, Math.min(max, Math.trunc(Number(e.target.value)) || 1)))}
                          className="mt-1 block h-10 w-24 rounded-lg border border-line bg-surface px-3" />
                      </label>
                      <Button type="submit" loading={add.isPending}>Add to cart</Button>
                    </form>
                  )}
                </div>
              </div>
            );
          }}
        </QueryState>
      </div>
      {query.data && <Reviews productId={id} />}
    </>
  );
}
