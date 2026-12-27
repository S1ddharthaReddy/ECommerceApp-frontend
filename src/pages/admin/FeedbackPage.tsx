import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { getAllFeedback } from '../../api/feedback.api';
import { SearchBox } from '../../components/admin/SearchBox';
import { matches } from '../../utils/search';
import { QueryState } from '../../components/common/QueryState';
import { PageHeader, Table } from '../../components/common/ui';
import { formatDate } from '../../utils/format';

export function FeedbackPage() {
  const [term, setTerm] = useState('');
  const query = useQuery({ queryKey: ['feedback'], queryFn: getAllFeedback });
  return (
    <>
      <PageHeader title="Feedback" />
      <p className="mb-4 text-sm text-muted">Read only: the API lets only the author edit or delete a review.</p>
      <div className="mb-4"><SearchBox label="Search product, customer or comment" value={term} onChange={setTerm} /></div>
      <QueryState query={query}>
        {(list) => (
          <Table head={['Product', 'Customer', 'Rating', 'Comment', 'Date']} empty="No feedback found."
            rows={list.filter((f) => matches(term, f.ProductName, f.CustomerName, f.Comment)).map((f) => ({
              key: f.Id,
              cells: [f.ProductName, f.CustomerName, `${f.Rating} / 5`, f.Comment ?? '—', formatDate(f.CreatedAt)],
            }))} />
        )}
      </QueryState>
    </>
  );
}
