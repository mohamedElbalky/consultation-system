import { useCallback, useState } from "react";
import { apiFetch } from "../api";

export const PAGE_SIZE = 5;

export function usePagination(endpoint) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [nextUrl, setNextUrl] = useState(null);
  const [prevUrl, setPrevUrl] = useState(null);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const fetchPage = useCallback(
    async (p) => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch(
          `${endpoint}?page=${p}`,
        );
        setData(res.results ?? res);
        setCount(res.count ?? res.length);
        setNextUrl(res.next ?? null);
        setPrevUrl(res.previous ?? null);
        setPage(p);
      } catch {
        setError("Failed to load data.");
      } finally {
        setLoading(false);
      }
    },
    [endpoint],
  );

  const goTo = useCallback((p) => fetchPage(p), [fetchPage]);
  const next = useCallback(() => {
    if (nextUrl) fetchPage(page + 1);
  }, [fetchPage, nextUrl, page]);
  const prev = useCallback(() => {
    if (prevUrl) fetchPage(page - 1);
  }, [fetchPage, prevUrl, page]);
  const refresh = useCallback(() => fetchPage(page), [fetchPage, page]);

  return {
    data,
    loading,
    error,
    page,
    count,
    totalPages,
    PAGE_SIZE,
    hasNext: !!nextUrl,
    hasPrev: !!prevUrl,
    goTo,
    next,
    prev,
    refresh,
  };
}
