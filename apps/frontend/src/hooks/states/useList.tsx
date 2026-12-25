import { useMemo, useState } from "react";

type TFilters = Record<string, string>;

const SORT = "-created_at";

/** A date input has no time zone: send the start or the end of that local day. */
const toDayStart = (date: string) => new Date(`${date}T00:00:00`).toISOString();
const toDayEnd = (date: string) =>
  new Date(`${date}T23:59:59.999`).toISOString();

/**
 * Search, sorting, pages and filters of one admin list. Filter names are the
 * query parameters of the API; `gte` and `lte` are the creation dates.
 */
const useList = () => {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(SORT);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filters, setFilters] = useState<TFilters>({});

  const params = useMemo(() => {
    const { gte, lte, ...rest } = filters;
    const entries = Object.entries({
      ...rest,
      gte: gte && toDayStart(gte),
      lte: lte && toDayEnd(lte),
      search,
    }).filter(([, value]) => value);

    return { page, limit, sort: sort || SORT, ...Object.fromEntries(entries) };
  }, [search, sort, page, limit, filters]);

  // Another set of rows starts at its first page
  const fromFirstPage =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setPage(1);
    };

  const isFiltered = Object.values(filters).some(Boolean);

  return {
    params,
    filters,
    isFiltered,
    setFilter: (name: string, value: string) =>
      fromFirstPage(setFilters)({ ...filters, [name]: value }),
    resetFilters: () => fromFirstPage(setFilters)({}),
    /** For `DataTable`, together with the total of the response. */
    table: {
      search,
      sort,
      page,
      limit,
      isFiltered,
      setSearch: fromFirstPage(setSearch),
      setSort: fromFirstPage(setSort),
      setPage,
      setLimit,
    },
  };
};

export type TList = ReturnType<typeof useList>;

export default useList;
