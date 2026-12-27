import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { createCategory, deleteCategory, getCategories, updateCategory } from '../../api/categories.api';
import { SearchBox } from '../../components/admin/SearchBox';
import { matches } from '../../utils/search';
import { Button } from '../../components/common/Button';
import { ConfirmButton } from '../../components/common/ConfirmButton';
import { Modal } from '../../components/common/Modal';
import { QueryState } from '../../components/common/QueryState';
import { Badge, PageHeader, Table } from '../../components/common/ui';
import { SchemaForm } from '../../components/forms/SchemaForm';
import { categorySchema } from '../../components/forms/schemas';
import { useAction } from '../../hooks/useAction';
import type { Category, CategoryInput } from '../../types/models';

export function CategoriesPage() {
  const [term, setTerm] = useState('');
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories });
  const save = useAction(
    (v: CategoryInput): Promise<unknown> => editing && editing !== 'new' ? updateCategory({ ...v, Id: editing.Id }) : createCategory(v),
    'Category saved', () => setEditing(null));
  const remove = useAction(deleteCategory, 'Category deactivated');

  return (
    <>
      <PageHeader title="Categories"><Button onClick={() => setEditing('new')}>Add category</Button></PageHeader>
      <div className="mb-4"><SearchBox label="Search categories" value={term} onChange={setTerm} /></div>
      <QueryState query={categories}>
        {(list) => (
          <Table head={['Name', 'Description', 'Status', 'Actions']} empty="No categories found."
            rows={list.filter((c) => matches(term, c.Name)).map((c) => ({
              key: c.Id,
              cells: [c.Name, c.Description, <Badge value={c.IsActive ? 'Active' : 'Inactive'} />,
                <span className="flex gap-2">
                  <Button variant="secondary" onClick={() => setEditing(c)}>Edit</Button>
                  {c.IsActive && <ConfirmButton label="Delete" message={`Deactivate ${c.Name}? The API offers no way to reactivate it.`} onConfirm={() => remove.mutate(c.Id)} />}
                </span>],
            }))} />
        )}
      </QueryState>
      {editing && (
        <Modal title={editing === 'new' ? 'Add category' : 'Edit category'} onClose={() => setEditing(null)}>
          <SchemaForm schema={categorySchema} submitLabel="Save category" pending={save.isPending} onSubmit={(v) => save.mutate(v)}
            defaults={editing === 'new' ? undefined : editing}
            fields={[{ name: 'Name', label: 'Name' }, { name: 'Description', label: 'Description', type: 'textarea' }]} />
        </Modal>
      )}
    </>
  );
}
