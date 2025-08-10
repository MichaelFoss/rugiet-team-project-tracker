import { useMemo } from 'react';
import type { UserWire } from '@shared/types/api';
import { useGenericTable } from '@/hooks/useGenericTable';
import { SearchInput } from '@/components/SearchInput';
import { flexRender, type ColumnDef } from '@tanstack/react-table';

interface UsersTableProps {
  data: UserWire[];
}

export function UsersTable({ data }: UsersTableProps) {
  const columns = useMemo<ColumnDef<UserWire>[]>(
    () => [
      {
        accessorKey: 'firstName',
        header: 'First Name',
      },
      {
        accessorKey: 'lastName',
        header: 'Last Name',
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: (ctx) => <a href={`mailto:${ctx.row.original.email}`}>{ctx.row.original.email}</a>,
      },
      {
        accessorKey: 'role',
        header: 'Role',
      },
    ],
    [],
  );

  const {
    table,
    filter: search,
    setFilter,
  } = useGenericTable({
    data,
    columns,
    searchKeys: ['firstName', 'lastName', 'email', 'role'],
  });

  return (
    <div className="space-y-3">
      <SearchInput
        value={search}
        placeholder="Filter..."
        onChange={setFilter}
        onClear={() => setFilter('')}
      />
      <div className="overflow-x-auto rounded-md border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const isSortable = header.column.getCanSort();
                  const sortDir = header.column.getIsSorted();

                  return (
                    <th
                      key={header.id}
                      onClick={isSortable ? header.column.getToggleSortingHandler() : undefined}
                      aria-sort={
                        sortDir ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'
                      }
                      className={`px-3 py-2 font-semibold text-gray-700 select-none ${isSortable ? 'cursor-pointer hover:bg-gray-100' : ''}`}
                    >
                      <div className="flex items-center gap-1">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <span className="text-xs">
                          {sortDir === 'asc' ? '🔼' : sortDir === 'desc' ? '🔽' : ''}
                        </span>
                      </div>
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-gray-500">
                  No users found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-2 border-t border-gray-200">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
