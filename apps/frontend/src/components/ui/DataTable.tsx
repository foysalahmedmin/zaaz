"use client";

import debounce from "@/utils/debounce";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import React, { useCallback, useMemo, useState } from "react";
import { Dropdown } from "./Dropdown";
import { FormControl } from "./FormControl";
import { Pagination } from "./Pagination";
import { Table } from "./Table";

// Types
export type TColumn<T, K extends keyof T = keyof T> = {
  name: string;
  field: K;
  isSortable?: boolean;
  isSearchable?: boolean;
  head?: (info: {
    head: TColumn<T, K>;
  }) => React.ReactNode | string | number | null | undefined;
  cell?: (info: {
    cell: T[K];
    row: T;
    index: number;
  }) => React.ReactNode | string | number | null | undefined;
  width?: string;
  minWidth?: string;
  maxWidth?: string;
  align?: "start" | "center" | "end";
  style?: React.CSSProperties;
  className?: string;
};

export type TState = {
  search?: string;
  sort?: string;
  page?: number;
  limit?: number;
  total?: number;
  /** Whether filters outside the table hide some rows. */
  isFiltered?: boolean;
  setSearch?: (search: string) => void;
  setSort?: (sort: string) => void;
  setPage?: (page: number) => void;
  setLimit?: (limit: number) => void;
};

export type TConfig = {
  isViewSearch?: boolean;
  isViewSort?: boolean;
  isViewPagination?: boolean;
};

export type TDataTableProps<T> = {
  title?: string;
  slot?: React.ReactNode | string | number | null | undefined;
  status?: "loading" | "error" | "success" | string;
  columns: TColumn<T>[];
  data: T[];
  config?: TConfig;
  state?: TState;
  onSelectionChange?: (selectedRows: T[]) => void;
  getRowId?: (row: T) => string;
  bulkActions?: (
    selectedRows: T[],
    clearSelection: () => void,
  ) => React.ReactNode;
};

type CellContentProps<T, K extends keyof T = keyof T> = {
  index: number;
  row: T;
  cell: T[K];
  formatter?: (info: {
    index: number;
    row: T;
    cell: T[K];
  }) => React.ReactNode | string | number | null | undefined;
};

type SkeletonTableRowsProps = {
  rows: number;
  cells: number;
};

// Columns Hook
const useColumns = <T extends Record<string, unknown>>(
  initialColumns: TColumn<T>[],
) => {
  const [selected, setSelected] = useState<string[]>(
    initialColumns?.map((c) => c?.name.toString()) || [],
  );

  const toggler = (column: TColumn<T>) => {
    setSelected((prev) =>
      prev.includes(column.name.toString())
        ? prev.filter((c) => c !== column.name.toString())
        : [...prev, column.name.toString()],
    );
  };

  const processedColumns = useMemo(() => {
    if (!(selected?.length > 0)) return [];
    return initialColumns?.filter((column) =>
      selected.includes(column.name.toString()),
    );
  }, [initialColumns, selected]);

  return { columns: processedColumns, selected, setSelected, toggler };
};

// Searching Hook
const useSearching = <T extends Record<string, unknown>>(
  data: T[],
  columns: TColumn<T>[],
  search?: string,
  isProcessed: boolean = false,
) => {
  return useMemo(() => {
    if (isProcessed || !search || search.trim() === "") return data;
    const checkIsSearchable = (field: keyof T) =>
      columns.some((c) => c.field === field && c.isSearchable);
    const searchLower = search.toLowerCase();
    return data.filter((item) =>
      Object.entries(item).some(([key, value]) => {
        if (
          (typeof value === "string" || typeof value === "number") &&
          checkIsSearchable(key as keyof T)
        ) {
          return value.toString().toLowerCase().includes(searchLower);
        }
        return false;
      }),
    );
  }, [data, columns, search, isProcessed]);
};

// Pagination Hook
const usePagination = <T extends Record<string, unknown>>(
  data: T[],
  page: number,
  limit: number,
  isProcessed: boolean = false,
) => {
  return useMemo(() => {
    if (isProcessed) return data;
    const startIndex = (page - 1) * limit;
    return data.slice(startIndex, startIndex + limit);
  }, [data, page, limit, isProcessed]);
};

// Sorting Hook
const useSorting = <T extends Record<string, unknown>>(
  data: T[],
  sort?: string,
  isProcessed: boolean = false,
): T[] => {
  return useMemo(() => {
    if (isProcessed || !sort || sort === "") return data;
    const sortField = sort.startsWith("-") ? sort.slice(1) : sort;
    const isDescending = sort.startsWith("-");
    return [...data].sort((a, b) => {
      const aValue = a[sortField as keyof T];
      const bValue = b[sortField as keyof T];
      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;
      let comparison = 0;
      if (typeof aValue === "number" && typeof bValue === "number") {
        comparison = aValue - bValue;
      } else if (typeof aValue === "string" && typeof bValue === "string") {
        comparison = aValue.localeCompare(bValue);
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      } else {
        comparison = String(aValue).localeCompare(String(bValue));
      }
      return isDescending ? -comparison : comparison;
    });
  }, [data, sort, isProcessed]);
};

// Animated sort icon
const SortIcon = ({ field, sort }: { field: string; sort?: string }) => {
  const isAsc = sort === field;
  const isDesc = sort === `-${field}`;
  return (
    <span className="relative ml-1 inline-flex h-4 w-4 items-center justify-center">
      <ArrowUpDown
        className={`absolute h-4 w-4 transition-all duration-200 ${
          isAsc || isDesc ? "scale-0 opacity-0" : "scale-100 opacity-40"
        }`}
      />
      <ArrowUp
        className={`text-primary absolute h-4 w-4 transition-all duration-200 ${
          isAsc ? "scale-100 opacity-100" : "scale-0 opacity-0"
        }`}
      />
      <ArrowDown
        className={`text-primary absolute h-4 w-4 transition-all duration-200 ${
          isDesc ? "scale-100 opacity-100" : "scale-0 opacity-0"
        }`}
      />
    </span>
  );
};

/** The buttons of a row stay in view when the table scrolls sideways. */
const getColumnClass = (name: string) =>
  name === "Actions" ? "bg-card sticky end-0" : undefined;

const SkeletonTableRows = ({ rows, cells }: SkeletonTableRowsProps) => {
  const skeletonRows = useMemo(
    () =>
      Array.from({ length: rows }, (_, rowIndex) => (
        <Table.Row key={`skeleton-${rowIndex}`}>
          {Array.from({ length: cells || 1 }, (_, cellIndex) => (
            <Table.Cell key={`skeleton-cell-${rowIndex}-${cellIndex}`}>
              <div className="bg-muted h-4 w-full animate-pulse rounded" />
            </Table.Cell>
          ))}
        </Table.Row>
      )),
    [rows, cells],
  );
  return <>{skeletonRows}</>;
};

// Cell Content Component
export const CellContent = <T extends Record<string, unknown>>({
  index,
  row,
  cell,
  formatter,
}: CellContentProps<T>) => {
  const renderValue = (val: unknown): React.ReactNode => {
    if (React.isValidElement(val)) return val;
    if (val === null || val === undefined) return "";
    if (
      typeof val === "string" ||
      typeof val === "number" ||
      typeof val === "boolean"
    )
      return String(val);
    if (Array.isArray(val)) {
      if (
        val.every(
          (item) => typeof item === "string" || typeof item === "number",
        )
      )
        return (val as (string | number)[]).join(", ");
      return JSON.stringify(val);
    }
    if (typeof val === "object") return JSON.stringify(val);
    return String(val);
  };

  if (formatter) return <>{formatter({ cell, row, index })}</>;
  return <>{renderValue(cell)}</>;
};

// DataTable Component
const DataTable = <T extends Record<string, unknown>>({
  title,
  slot,
  columns,
  data,
  config,
  state,
  status,
  onSelectionChange,
  getRowId,
  bulkActions,
}: TDataTableProps<T>) => {
  // A parent that controls the page gives rows that the server searched,
  // sorted and cut already
  const isProcessed = Boolean(state?.setPage);
  const {
    isViewSearch = true,
    isViewSort = true,
    isViewPagination = true,
  } = config || {};

  // What the parent does not control is kept here
  const [local, setLocal] = useState({
    search: "",
    sort: "",
    page: 1,
    limit: 10,
  });
  const set =
    <K extends keyof typeof local>(key: K) =>
    (value: (typeof local)[K]) =>
      setLocal((prev) => ({ ...prev, [key]: value }));

  const currentSearch = state?.search ?? local.search;
  const currentSort = state?.sort ?? local.sort;
  const currentPage = state?.page ?? local.page;
  const currentLimit = state?.limit ?? local.limit;
  const onSearchChange = state?.setSearch ?? set("search");
  const onSortChange = state?.setSort ?? set("sort");
  const onPageChange = state?.setPage ?? set("page");
  const onLimitChange = state?.setLimit ?? set("limit");

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const defaultGetRowId = useCallback(
    (row: T) => String((row as any)._id || (row as any).id || ""),
    [],
  );
  const resolveRowId = getRowId || defaultGetRowId;

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
    onSelectionChange?.([]);
  }, [onSelectionChange]);

  const searchedData = useSearching(data, columns, currentSearch, isProcessed);
  const sortedData = useSorting(searchedData, currentSort, isProcessed);

  const totalCount = isProcessed ? (state?.total ?? 0) : sortedData.length;

  const paginatedData = usePagination(
    sortedData,
    currentPage,
    currentLimit,
    isProcessed,
  );

  const paginatedIds = useMemo(
    () => paginatedData.map((r) => resolveRowId(r)),
    [paginatedData, resolveRowId],
  );

  const allPageSelected =
    paginatedIds.length > 0 && paginatedIds.every((id) => selectedIds.has(id));
  const somePageSelected =
    !allPageSelected && paginatedIds.some((id) => selectedIds.has(id));

  const handleSelectAll = useCallback(() => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        paginatedIds.forEach((id) => next.delete(id));
      } else {
        paginatedIds.forEach((id) => next.add(id));
      }
      const nextSelected = data.filter((r) => next.has(resolveRowId(r)));
      onSelectionChange?.(nextSelected);
      return next;
    });
  }, [allPageSelected, paginatedIds, data, resolveRowId, onSelectionChange]);

  const handleSelectRow = useCallback(
    (row: T) => {
      const id = resolveRowId(row);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        const nextSelected = data.filter((r) => next.has(resolveRowId(r)));
        onSelectionChange?.(nextSelected);
        return next;
      });
    },
    [data, resolveRowId, onSelectionChange],
  );

  const selectedRows = useMemo(
    () => data.filter((r) => selectedIds.has(resolveRowId(r))),
    [data, selectedIds, resolveRowId],
  );

  const getFieldValue = useCallback(
    (row: T, field: keyof T): T[keyof T] => row?.[field],
    [],
  );

  const handleSortClick = (field: string) => {
    if (currentSort === field) onSortChange(`-${field}`);
    else if (currentSort === `-${field}`) onSortChange("");
    else onSortChange(field);
  };

  const handleSearchChange = debounce((value: string | null) => {
    onSearchChange(value || "");
  }, 500);

  const { columns: processedColumns, selected, toggler } = useColumns(columns);

  const hasSelection = onSelectionChange !== undefined;
  const colSpanTotal = processedColumns.length + (hasSelection ? 1 : 0);

  return (
    <div className="w-full space-y-4">
      {/* Toolbar */}
      <div className="flex w-full flex-col flex-wrap gap-4 lg:flex-row lg:items-center lg:justify-between">
        {title && (
          <div className="flex flex-1 items-center">
            <h1 className="text-2xl font-bold">{title}</h1>
          </div>
        )}
        <div className="flex w-full flex-1 items-center gap-3">
          {isViewSearch && (
            <div className="flex-1">
              <FormControl
                className="w-full min-w-12"
                as="input"
                type="search"
                onChange={(e) => handleSearchChange(e.target.value || null)}
                defaultValue={currentSearch}
                placeholder="Search…"
                aria-label="Search"
              />
            </div>
          )}

          <Dropdown side={"end"} className={isViewSearch ? "" : "ms-auto"}>
            <Dropdown.Trigger className="" variant={"outline"}>
              <span>Columns</span>
            </Dropdown.Trigger>
            <Dropdown.Content className="top-full right-0 mt-1 min-w-40">
              {columns.map((column) => (
                <label
                  key={column.name}
                  className="hover:bg-muted flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm"
                >
                  <input
                    className="accent-accent size-4 cursor-pointer"
                    type="checkbox"
                    checked={selected.includes(column.name)}
                    onChange={() => toggler(column)}
                  />
                  {column.name}
                </label>
              ))}
            </Dropdown.Content>
          </Dropdown>

          {slot && <>{slot}</>}
        </div>
      </div>

      {/* Bulk action bar */}
      {hasSelection && selectedIds.size > 0 && bulkActions && (
        <div className="bg-primary/5 border-primary/20 flex items-center gap-3 rounded-lg border px-4 py-2">
          <span className="text-primary text-sm font-medium">
            {selectedIds.size} row{selectedIds.size !== 1 ? "s" : ""} selected
          </span>
          <div className="flex items-center gap-2">
            {bulkActions(selectedRows, clearSelection)}
          </div>
          <button
            onClick={clearSelection}
            className="text-muted-foreground hover:text-foreground ml-auto text-xs underline transition-colors"
          >
            Clear
          </button>
        </div>
      )}

      <Table>
        <Table.Header>
          <Table.Row>
            {hasSelection && (
              <Table.Head style={{ width: "44px" }}>
                <input
                  type="checkbox"
                  aria-label="Select all rows on this page"
                  className="accent-primary size-4 cursor-pointer rounded"
                  checked={allPageSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = somePageSelected;
                  }}
                  onChange={handleSelectAll}
                  disabled={status === "loading" || paginatedData.length === 0}
                />
              </Table.Head>
            )}
            {processedColumns?.map((head, index) => (
              <Table.Head
                key={`header-${head.field as string}-${index}`}
                style={head.style}
                className={getColumnClass(head.name)}
              >
                {head.isSortable && isViewSort ? (
                  <button
                    className="flex items-center gap-1 font-medium"
                    onClick={() => handleSortClick(head.field as string)}
                    type="button"
                    disabled={status === "loading"}
                  >
                    {head.head ? head.head({ head }) : head.name}
                    {status !== "loading" && (
                      <SortIcon
                        field={head.field as string}
                        sort={currentSort}
                      />
                    )}
                  </button>
                ) : (
                  <>{head.head ? head.head({ head }) : head.name}</>
                )}
              </Table.Head>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {status === "loading" ? (
            <SkeletonTableRows rows={currentLimit} cells={colSpanTotal} />
          ) : status === "error" ? (
            <Table.Row>
              <Table.Cell
                colSpan={colSpanTotal}
                className="text-destructive py-10 text-center"
              >
                <div className="flex flex-col items-center gap-2">
                  <span className="font-medium">
                    This list could not be loaded
                  </span>
                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="text-foreground text-sm underline"
                  >
                    Try again
                  </button>
                </div>
              </Table.Cell>
            </Table.Row>
          ) : paginatedData.length === 0 ? (
            <Table.Row>
              <Table.Cell
                colSpan={colSpanTotal}
                className="text-muted-foreground py-12 text-center"
              >
                {currentSearch || state?.isFiltered
                  ? "Nothing matches your search or filters"
                  : "Nothing here yet"}
              </Table.Cell>
            </Table.Row>
          ) : (
            paginatedData.map((row, rowIndex) => {
              const rowId = resolveRowId(row);
              const isSelected = selectedIds.has(rowId);
              return (
                <Table.Row
                  key={rowId || rowIndex}
                  className={`transition-colors ${isSelected ? "bg-primary/5" : ""}`}
                >
                  {hasSelection && (
                    <Table.Cell style={{ width: "44px" }}>
                      <input
                        type="checkbox"
                        aria-label={`Select row ${rowIndex + 1}`}
                        className="accent-primary size-4 cursor-pointer rounded"
                        checked={isSelected}
                        onChange={() => handleSelectRow(row)}
                      />
                    </Table.Cell>
                  )}
                  {processedColumns.map((head, cellIndex) => (
                    <Table.Cell
                      key={`cell-${rowIndex}-${cellIndex}`}
                      style={head.style}
                      className={getColumnClass(head.name)}
                    >
                      <CellContent
                        index={rowIndex}
                        row={row}
                        cell={getFieldValue(row, head.field)}
                        formatter={head.cell}
                      />
                    </Table.Cell>
                  ))}
                </Table.Row>
              );
            })
          )}
        </Table.Body>
      </Table>

      {isViewPagination && totalCount > 0 && (
        <Pagination
          total={totalCount}
          limit={currentLimit}
          page={currentPage}
          setLimit={onLimitChange}
          setPage={onPageChange}
        />
      )}
    </div>
  );
};

export default DataTable;
