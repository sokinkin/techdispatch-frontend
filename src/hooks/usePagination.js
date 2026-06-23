import { useEffect, useState } from "react";

// Client-side pagination over an in-memory list. Returns the current page's
// items plus controls. Changing the page size resets to the first page; if the
// list shrinks (e.g. a filter is applied) the current page is clamped.
export function usePagination(items, initialSize = 10) {
  const [pageSize, setPageSize] = useState(initialSize);
  const [page, setPage] = useState(1);

  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const start = (page - 1) * pageSize;
  const pageItems = items.slice(start, start + pageSize);

  const changePageSize = (n) => {
    setPageSize(n);
    setPage(1);
  };

  return { pageItems, page, setPage, pageCount, pageSize, setPageSize: changePageSize };
}
