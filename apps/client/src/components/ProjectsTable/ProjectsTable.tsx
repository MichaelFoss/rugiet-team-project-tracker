import { useMemo } from 'react';
import type { ProjectWire } from '@shared/types/api';
import { useGenericTable } from '@/hooks/useGenericTable';
import { SearchInput } from '@/components/SearchInput';
import { flexRender, type ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/Button';
import { useNavigate } from 'react-router-dom';

interface ProjectsTableProps {
  data: ProjectWire[];
  onEdit: (p: ProjectWire) => void;
  onDelete: (p: ProjectWire) => void;
  canModify?: boolean;
}

export function ProjectsTable({ data, onEdit, onDelete, canModify = false }: ProjectsTableProps) {
  const navigate = useNavigate();

  const columns = useMemo<ColumnDef<ProjectWire>[]>(
    () => [
      { accessorKey: 'name', header: 'Name' },
      { accessorKey: 'description', header: 'Description' },
      {
        accessorKey: 'owner',
        header: 'Owner',
        cell: ({ row }) => {
          const owner = row.original.owner;
          return `${owner.firstName} ${owner.lastName}`;
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: { style: { textAlign: 'right' } },
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex gap-2 justify-end">
              <Button variant="blue" onClick={() => navigate(`/projects/${p.projectId}`)}>
                Open
              </Button>
              {canModify && (
                <>
                  <Button variant="none" onClick={() => onEdit(p)}>
                    Edit
                  </Button>
                  <Button variant="red" onClick={() => onDelete(p)}>
                    Delete
                  </Button>
                </>
              )}
            </div>
          );
        },
      },
    ],
    [onEdit, onDelete, canModify],
  );

  const { table, filter, setFilter } = useGenericTable<ProjectWire>({
    data,
    columns,
    searchKeys: ['name', 'description'],
  });

  return (
    <>
      <div className="mb-3">
        <SearchInput
          value={filter}
          placeholder="Filter..."
          onChange={setFilter}
          onClear={() => setFilter('')}
        />
      </div>
      <table className="w-full border-collapse">
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((header) => {
                const sortDir = header.column.getIsSorted();
                return (
                  <th
                    key={header.id}
                    onClick={
                      header.column.getCanSort()
                        ? header.column.getToggleSortingHandler()
                        : undefined
                    }
                    className="cursor-pointer select-none border-b px-3 py-2 text-left"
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
              <td className="px-3 py-4 text-gray-500" colSpan={columns.length}>
                No projects found.
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="border-b px-3 py-2">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </>
  );
}
