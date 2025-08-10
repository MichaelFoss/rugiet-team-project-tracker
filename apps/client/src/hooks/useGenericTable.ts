import {
  type ColumnDef,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  useReactTable,
  type SortingState,
} from '@tanstack/react-table';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

export function useGenericTable<TData>({
  data,
  columns,
  searchKeys = [],
}: {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  searchKeys?: (keyof TData)[];
}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filter, setFilter] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);

  useEffect(() => {
    const sortParam = searchParams.get('sort');
    const dirParam = searchParams.get('dir');
    if (sortParam && dirParam) {
      setSorting([{ id: sortParam, desc: dirParam === 'desc' }]);
    }

    const filterParam = searchParams.get('filter');
    if (filterParam) {
      setFilter(filterParam);
    }
  }, []);

  useEffect(() => {
    const current = Object.fromEntries(searchParams.entries());
    if (sorting.length > 0) {
      current.sort = sorting?.[0]?.id || '';
      current.dir = sorting?.[0]?.desc ? 'desc' : 'asc';
    } else {
      delete current.sort;
      delete current.dir;
    }
    setSearchParams(current, { replace: true });
  }, [sorting]);

  useEffect(() => {
    const current = Object.fromEntries(searchParams.entries());
    if (filter.length > 0) {
      current.filter = filter;
    } else {
      delete current.filter;
    }
    setSearchParams(current, { replace: true });
  }, [filter]);

  // Dynamically generate a fuzzyFilter using closure to capture searchKeys
  const fuzzyFilter = (row: any, _columnId: string, value: string): boolean => {
    const keysToSearch =
      searchKeys && searchKeys.length > 0 ? searchKeys : Object.keys(row.original);
    return keysToSearch.some((key) => {
      const field = row.original[key];
      return String(field).toLowerCase().includes(value.toLowerCase());
    });
  };

  const table = useReactTable<TData>({
    data,
    columns,
    state: {
      sorting,
      globalFilter: filter,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: fuzzyFilter,
  });

  return { table, filter, setFilter, sorting, setSorting };
}
