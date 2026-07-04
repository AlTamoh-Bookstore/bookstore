import { useMemo, useState } from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import type { SortingState } from '@tanstack/react-table';
import { Button } from '@/components/ui/Button';
import { TableRowSkeleton } from '@/components/ui/Skeletons';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatMoney } from '@/lib/currency';
import { accentFor } from '@/features/books/categoryAccent';
import type { Book } from '@/features/books/types';
import { useDeleteHostBookMutation, useListHostBooksQuery } from '../hostApi';

const columnHelper = createColumnHelper<Book>();

export function BookDataTable({ onEdit }: { onEdit: (book: Book) => void }) {
  const { data, isLoading } = useListHostBooksQuery({ pageSize: 200 });
  const [deleteBook] = useDeleteHostBookMutation();
  const [sorting, setSorting] = useState<SortingState>([{ id: 'createdAt', desc: true }]);
  const [globalFilter, setGlobalFilter] = useState('');

  const columns = useMemo(
    () => [
      columnHelper.accessor('title', { header: 'العنوان' }),
      columnHelper.accessor('author', { header: 'المؤلف' }),
      columnHelper.accessor('category', {
        header: 'التصنيف',
        cell: (info) => {
          const accent = accentFor(info.getValue());
          return (
            <span className="rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ background: accent.badgeBg, color: accent.badgeText }}>
              {info.getValue()}
            </span>
          );
        },
      }),
      columnHelper.accessor('price', { header: 'السعر', cell: (info) => formatMoney(info.getValue(), 'TRY') }),
      columnHelper.accessor('stock', { header: 'المخزون' }),
      columnHelper.accessor('createdAt', { header: 'أضيف في', cell: (info) => info.getValue().slice(0, 10) }),
      columnHelper.display({
        id: 'actions',
        header: 'إجراءات',
        cell: ({ row }) => (
          <div className="flex gap-2">
            <button
              onClick={() => onEdit(row.original)}
              aria-label={`تعديل ${row.original.title}`}
              className="cursor-pointer rounded-lg border border-[var(--surface-border)] bg-[var(--surface-bg)] px-2.5 py-1.5 text-[var(--surface-text)]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z" />
              </svg>
            </button>
            <button
              onClick={() => {
                if (confirm('هل تريد حذف هذا الكتاب؟')) deleteBook(row.original.id);
              }}
              aria-label={`حذف ${row.original.title}`}
              className="cursor-pointer rounded-lg bg-red-600/10 px-2.5 py-1.5 text-red-600"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              </svg>
            </button>
          </div>
        ),
      }),
    ],
    [deleteBook, onEdit],
  );

  const table = useReactTable({
    data: data?.books ?? [],
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  });

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[var(--surface-border)]">
        <TableRowSkeleton columns={7} />
        <TableRowSkeleton columns={7} />
        <TableRowSkeleton columns={7} />
      </div>
    );
  }

  if (!data || data.books.length === 0) {
    return <EmptyState icon="📚" title="لا توجد كتب بعد" description="أضف أول كتاب من تبويب (إضافة كتاب)" />;
  }

  return (
    <div>
      <div className="mb-4">
        <label htmlFor="table-filter" className="sr-only">
          بحث في الجدول
        </label>
        <input
          id="table-filter"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="بحث في كتبك..."
          className="w-full max-w-80 rounded-xl border border-[var(--surface-border)] bg-[var(--surface-bg)] px-4 py-2.5 text-sm text-[var(--surface-text)]"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--surface-border)]">
        <table className="w-full min-w-175 border-collapse text-sm">
          <thead className="bg-[var(--surface-bg)] text-xs font-extrabold text-[var(--surface-muted)]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => (
                  <th key={header.id} className="px-4.5 py-3.5 text-right">
                    <button
                      onClick={header.column.getToggleSortingHandler()}
                      className="flex cursor-pointer items-center gap-1"
                      disabled={!header.column.getCanSort()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{ asc: '↑', desc: '↓' }[header.column.getIsSorted() as string] ?? ''}
                    </button>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-t border-[var(--surface-border)] text-[var(--surface-text)]">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4.5 py-3.5">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-xs text-[var(--surface-muted)]">
          صفحة {table.getState().pagination.pageIndex + 1} من {table.getPageCount() || 1}
        </span>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
            السابق
          </Button>
          <Button variant="ghost" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
            التالي
          </Button>
        </div>
      </div>
    </div>
  );
}
