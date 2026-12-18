import {
  type ColumnFiltersState,
  type ColumnPinningState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type TableOptions,
  type TableState,
  type Updater,
  getCoreRowModel,
  getFacetedMinMaxValues,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable
} from '@tanstack/react-table';
import { useNavigate, useSearch } from '@tanstack/react-router';
import * as React from 'react';

import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { parseSortingState, serializeSortingState } from '@/lib/parsers';
import type { ExtendedColumnSort } from '@/types/data-table';

const ARRAY_SEPARATOR = ',';
const DEBOUNCE_MS = 300;

type SearchParams = Record<string, unknown>;
type SearchUpdater = (prev: SearchParams) => SearchParams;
type TableNavigate = (opts: { search: SearchUpdater; replace?: boolean }) => Promise<void> | void;

interface UseDataTableProps<TData>
  extends
    Omit<
      TableOptions<TData>,
      | 'state'
      | 'pageCount'
      | 'getCoreRowModel'
      | 'manualFiltering'
      | 'manualPagination'
      | 'manualSorting'
      | 'enableHiding'
      | 'onColumnVisibilityChange'
    >,
    Required<Pick<TableOptions<TData>, 'pageCount'>> {
  initialState?: Omit<Partial<TableState>, 'sorting' | 'columnVisibility'> & {
    sorting?: ExtendedColumnSort<TData>[];
  };
  history?: 'push' | 'replace';
  debounceMs?: number;
  throttleMs?: number;
  clearOnDefault?: boolean;
  enableAdvancedFilter?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  startTransition?: React.TransitionStartFunction;
}

export function useDataTable<TData>(props: UseDataTableProps<TData>) {
  const {
    columns,
    pageCount = -1,
    initialState,
    history = 'replace',
    debounceMs = DEBOUNCE_MS,
    enableAdvancedFilter = false,
    shallow = true,
    ...tableProps
  } = props;

  const search = useSearch({ strict: false }) as SearchParams;
  const navigate = useNavigate() as TableNavigate;

  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>(
    initialState?.rowSelection ?? {}
  );
  const [columnPinning, setColumnPinning] = React.useState<ColumnPinningState>(
    initialState?.columnPinning ?? {}
  );

  // Read pagination from search params
  const page = (search.page as number) ?? 1;
  const perPage = (search.perPage as number) ?? initialState?.pagination?.pageSize ?? 10;

  const pagination: PaginationState = React.useMemo(
    () => ({
      pageIndex: page - 1,
      pageSize: perPage
    }),
    [page, perPage]
  );

  const onPaginationChange = React.useCallback(
    (updaterOrValue: Updater<PaginationState>) => {
      const newPagination =
        typeof updaterOrValue === 'function' ? updaterOrValue(pagination) : updaterOrValue;
      void navigate({
        search: (prev) => ({
          ...prev,
          page: newPagination.pageIndex + 1,
          perPage: newPagination.pageSize
        }),
        replace: history === 'replace'
      });
    },
    [pagination, navigate, history]
  );

  // Read sorting from search params
  const columnIds = React.useMemo(() => {
    return new Set(columns.map((column) => column.id).filter(Boolean) as string[]);
  }, [columns]);

  const sorting = React.useMemo(
    () =>
      parseSortingState<TData>(search.sort as string | undefined, columnIds) ??
      initialState?.sorting ??
      [],
    [search.sort, columnIds, initialState?.sorting]
  );

  const onSortingChange = React.useCallback(
    (updaterOrValue: Updater<SortingState>) => {
      const newSorting =
        typeof updaterOrValue === 'function' ? updaterOrValue(sorting) : updaterOrValue;
      void navigate({
        search: (prev) => ({
          ...prev,
          sort:
            newSorting.length > 0
              ? serializeSortingState(newSorting as ExtendedColumnSort<TData>[])
              : undefined
        }),
        replace: history === 'replace'
      });
    },
    [sorting, navigate, history]
  );

  // Filter handling
  const filterableColumns = React.useMemo(() => {
    if (enableAdvancedFilter) return [];
    return columns.filter((column) => column.enableColumnFilter);
  }, [columns, enableAdvancedFilter]);

  // Read filter values from search params
  const filterValues = React.useMemo(() => {
    if (enableAdvancedFilter) return {};
    const values: Record<string, string | string[] | null> = {};
    for (const column of filterableColumns) {
      const key = column.id ?? '';
      const val = search[key];
      if (val !== undefined && val !== null) {
        if (column.meta?.options) {
          // Array filter - stored as comma-separated string
          values[key] = typeof val === 'string' ? val.split(ARRAY_SEPARATOR) : null;
        } else if (typeof val === 'string') {
          values[key] = val;
        } else if (typeof val === 'number' || typeof val === 'boolean') {
          // Search schemas may coerce a filter to a number/boolean (e.g. z.coerce.number()
          // for an id filter) — normalize it back to a string so it round-trips correctly.
          values[key] = String(val);
        } else {
          values[key] = null;
        }
      } else {
        values[key] = null;
      }
    }
    return values;
  }, [search, filterableColumns, enableAdvancedFilter]);

  const debouncedSetFilterValues = useDebouncedCallback(
    (values: Record<string, string | string[] | null>) => {
      void navigate({
        search: (prev) => {
          const next: SearchParams = { ...prev, page: 1 };
          for (const [key, value] of Object.entries(values)) {
            if (value === null || value === undefined) {
              delete next[key];
            } else if (Array.isArray(value)) {
              next[key] = value.join(ARRAY_SEPARATOR);
            } else {
              next[key] = value;
            }
          }
          return next;
        },
        replace: history === 'replace'
      });
    },
    debounceMs
  );

  const initialColumnFilters: ColumnFiltersState = React.useMemo(() => {
    if (enableAdvancedFilter) return [];

    return Object.entries(filterValues).reduce<ColumnFiltersState>((filters, [key, value]) => {
      if (value !== null) {
        filters.push({
          id: key,
          value
        });
      }
      return filters;
    }, []);
  }, [filterValues, enableAdvancedFilter]);

  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>(initialColumnFilters);

  React.useEffect(() => {
    setColumnFilters((current) =>
      areColumnFiltersEqual(current, initialColumnFilters) ? current : initialColumnFilters
    );
  }, [initialColumnFilters]);

  const onColumnFiltersChange = React.useCallback(
    (updaterOrValue: Updater<ColumnFiltersState>) => {
      if (enableAdvancedFilter) return;

      const next =
        typeof updaterOrValue === 'function' ? updaterOrValue(columnFilters) : updaterOrValue;

      const filterUpdates: Record<string, string | string[] | null> = {};
      for (const filter of next) {
        if (filterableColumns.find((column) => column.id === filter.id)) {
          filterUpdates[filter.id] = filter.value as string | string[];
        }
      }

      for (const prevFilter of columnFilters) {
        if (!next.some((filter) => filter.id === prevFilter.id)) {
          filterUpdates[prevFilter.id] = null;
        }
      }

      debouncedSetFilterValues(filterUpdates);
      setColumnFilters(next);
    },
    [columnFilters, debouncedSetFilterValues, filterableColumns, enableAdvancedFilter]
  );

  const table = useReactTable({
    ...tableProps,
    columns,
    initialState,
    pageCount,
    state: {
      pagination,
      sorting,
      columnPinning,
      rowSelection,
      columnFilters
    },
    defaultColumn: {
      ...tableProps.defaultColumn,
      enableColumnFilter: false
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onPaginationChange,
    onSortingChange,
    onColumnFiltersChange,
    onColumnPinningChange: setColumnPinning,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues(),
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true
  });

  return { table, shallow, debounceMs, throttleMs: props.throttleMs };
}

function areColumnFiltersEqual(left: ColumnFiltersState, right: ColumnFiltersState) {
  if (left.length !== right.length) return false;

  return left.every((leftFilter, index) => {
    const rightFilter = right[index];
    if (!rightFilter || leftFilter.id !== rightFilter.id) return false;

    const leftValue = leftFilter.value;
    const rightValue = rightFilter.value;
    if (Array.isArray(leftValue) || Array.isArray(rightValue)) {
      return (
        Array.isArray(leftValue) &&
        Array.isArray(rightValue) &&
        leftValue.length === rightValue.length &&
        leftValue.every((item, valueIndex) => item === rightValue[valueIndex])
      );
    }

    return leftValue === rightValue;
  });
}
