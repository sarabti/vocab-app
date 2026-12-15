"use client";

import { unstable_rethrow } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { listWordsAction } from "@/lib/actions/word.actions";
import type { Word, WordSort } from "@/types";

type LoadStatus = "loading" | "ready" | "error";

export function useWordList() {
  const [sort, setSortState] = useState<WordSort>("desc");
  const [words, setWords] = useState<Word[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const requestRef = useRef(0);
  const inFlightRef = useRef(false);

  const setSort = useCallback((next: WordSort) => {
    setSortState((current) => {
      if (current === next) return current;
      setWords([]);
      setHasNextPage(false);
      setMoreError(false);
      setLoadingMore(false);
      setStatus("loading");
      inFlightRef.current = false;
      return next;
    });
  }, []);

  const retry = useCallback(() => {
    setWords([]);
    setHasNextPage(false);
    setMoreError(false);
    setLoadingMore(false);
    setStatus("loading");
    inFlightRef.current = false;
    setRetryKey((value) => value + 1);
  }, []);

  useEffect(() => {
    const requestId = ++requestRef.current;
    let cancelled = false;

    void (async () => {
      try {
        const result = await listWordsAction({ page: 1, sort });
        if (cancelled || requestId !== requestRef.current) return;
        setWords(result.words);
        setPage(result.page);
        setHasNextPage(result.hasNextPage);
        setStatus("ready");
      } catch (error) {
        unstable_rethrow(error);
        if (cancelled || requestId !== requestRef.current) return;
        setWords([]);
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [retryKey, sort]);

  const loadMore = useCallback(() => {
    if (inFlightRef.current || status !== "ready" || !hasNextPage || moreError) {
      return;
    }

    const requestId = ++requestRef.current;
    const nextPage = page + 1;
    inFlightRef.current = true;
    setLoadingMore(true);
    setMoreError(false);

    void (async () => {
      try {
        const result = await listWordsAction({ page: nextPage, sort });
        if (requestId !== requestRef.current) return;
        setWords((current) => [...current, ...result.words]);
        setPage(result.page);
        setHasNextPage(result.hasNextPage);
      } catch (error) {
        unstable_rethrow(error);
        if (requestId !== requestRef.current) return;
        setMoreError(true);
      } finally {
        if (requestId === requestRef.current) {
          inFlightRef.current = false;
          setLoadingMore(false);
        }
      }
    })();
  }, [hasNextPage, moreError, page, sort, status]);

  const retryMore = useCallback(() => {
    setMoreError(false);
    if (inFlightRef.current || status !== "ready" || !hasNextPage) return;

    const requestId = ++requestRef.current;
    const nextPage = page + 1;
    inFlightRef.current = true;
    setLoadingMore(true);

    void (async () => {
      try {
        const result = await listWordsAction({ page: nextPage, sort });
        if (requestId !== requestRef.current) return;
        setWords((current) => [...current, ...result.words]);
        setPage(result.page);
        setHasNextPage(result.hasNextPage);
      } catch (error) {
        unstable_rethrow(error);
        if (requestId !== requestRef.current) return;
        setMoreError(true);
      } finally {
        if (requestId === requestRef.current) {
          inFlightRef.current = false;
          setLoadingMore(false);
        }
      }
    })();
  }, [hasNextPage, page, sort, status]);

  return {
    sort,
    setSort,
    words,
    status,
    loadingMore,
    moreError,
    hasNextPage,
    loadMore,
    retry,
    retryMore,
  };
}
