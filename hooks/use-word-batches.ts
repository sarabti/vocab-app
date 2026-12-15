"use client";

import { unstable_rethrow } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  listBatchSummariesAction,
  listBatchWordsAction,
} from "@/lib/actions/word.actions";
import type { Word, WordBatchSummary } from "@/types";

type LoadStatus = "loading" | "ready" | "error";

export function useWordBatches() {
  const [summaries, setSummaries] = useState<WordBatchSummary[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [words, setWords] = useState<Word[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [wordsStatus, setWordsStatus] = useState<LoadStatus | "idle">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [wordsRetry, setWordsRetry] = useState(0);
  const cache = useRef(new Map<number, Word[]>());

  const reload = useCallback(() => {
    cache.current.clear();
    setWords([]);
    setWordsStatus("loading");
    setStatus("loading");
    setReloadKey((value) => value + 1);
  }, []);

  const selectBatch = useCallback((number: number) => {
    setSelected(number);
    const cached = cache.current.get(number);
    if (cached) {
      setWords(cached);
      setWordsStatus("ready");
      return;
    }
    setWords([]);
    setWordsStatus("loading");
  }, []);

  const retryWords = useCallback(() => {
    if (selected == null) return;
    cache.current.delete(selected);
    setWords([]);
    setWordsStatus("loading");
    setWordsRetry((value) => value + 1);
  }, [selected]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const next = await listBatchSummariesAction();
        if (cancelled) return;
        setSummaries(next);
        setSelected((current) => {
          if (current != null && next.some((batch) => batch.number === current)) {
            return current;
          }
          return next[0]?.number ?? null;
        });
        setStatus("ready");
      } catch (error) {
        unstable_rethrow(error);
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (selected == null || cache.current.has(selected)) return;

    let cancelled = false;

    void (async () => {
      try {
        const next = await listBatchWordsAction(selected);
        if (cancelled) return;
        cache.current.set(selected, next);
        setWords(next);
        setWordsStatus("ready");
      } catch (error) {
        unstable_rethrow(error);
        if (!cancelled) setWordsStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey, selected, wordsRetry]);

  return {
    summaries,
    selected,
    selectBatch,
    words,
    status,
    wordsStatus,
    reload,
    retryWords,
  };
}
