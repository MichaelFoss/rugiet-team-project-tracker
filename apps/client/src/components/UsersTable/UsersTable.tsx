import type { User } from '@shared/prisma/client';
import { useGenericTable } from '@/hooks/useGenericTable';
import { SearchInput } from '../SearchInput/SearchInput';
import { flexRender, type ColumnDef } from '@tanstack/react-table';
import { useMemo } from 'react';

interface UsersTableProps {
  data: User[];
}

export function UsersTable({ data }: UsersTableProps) {
  const columns = useMemo<ColumnDef<User>[]>(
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

  const { table, search, setSearch } = useGenericTable({
    data,
    columns,
    searchKeys: ['firstName', 'lastName', 'email', 'role'],
  });

  return (
    <>
      <SearchInput value={search} onChange={setSearch} />
      <table>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const isSortable = header.column.getCanSort();
                const sortDir = header.column.getIsSorted();

                return (
                  <th
                    key={header.id}
                    onClick={isSortable ? header.column.getToggleSortingHandler() : undefined}
                    style={{ cursor: isSortable ? 'pointer' : 'default' }}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {sortDir === 'asc' ? ' 🔼' : sortDir === 'desc' ? ' 🔽' : ''}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>No users found.</td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </>
  );
}
