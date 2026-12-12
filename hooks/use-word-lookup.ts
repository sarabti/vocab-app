"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { buildLookupLinks, fetchPronunciation } from "@/lib/word-lookup";
import type { EntryKind, SearchResult } from "@/types";

export function useWordLookup() {
  const [result, setResult] = useState<SearchResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playingRef = useRef(false);
  const requestId = useRef(0);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  function stopAudio() {
    const audio = audioRef.current;
    audioRef.current = null;
    playingRef.current = false;
    audio?.pause();
    setPlaying(false);
  }

  function clear() {
    requestId.current += 1;
    setResult(null);
    setSearching(false);
    stopAudio();
  }

  async function search(word: string, kind: EntryKind) {
    const trimmed = word.trim();
    if (!trimmed || searching) return;

    const links = buildLookupLinks(trimmed);
    if (!links) {
      toast.error("Use letters or numbers.");
      return;
    }

    stopAudio();
    const id = requestId.current + 1;
    requestId.current = id;

    if (kind === "idiom") {
      setResult({ kind, links, pronunciation: null });
      return;
    }

    setSearching(true);
    setResult({ kind, links, pronunciation: { status: "loading" } });

    try {
      const pronunciation = await fetchPronunciation(trimmed);
      if (requestId.current !== id) return;
      setResult({
        kind,
        links,
        pronunciation: pronunciation
          ? { status: "ready", value: pronunciation }
          : { status: "missing" },
      });
    } catch {
      if (requestId.current !== id) return;
      toast.error("Couldn't load pronunciation.");
      setResult({ kind, links, pronunciation: { status: "missing" } });
    } finally {
      if (requestId.current === id) setSearching(false);
    }
  }

  function playPronunciation(src: string) {
    if (playingRef.current) return;

    const previous = audioRef.current;
    audioRef.current = null;
    previous?.pause();

    const audio = new Audio(src);
    let reported = false;
    const fail = () => {
      if (audioRef.current !== audio || reported) return;
      reported = true;
      audioRef.current = null;
      playingRef.current = false;
      setPlaying(false);
      toast.error("Couldn't play the pronunciation.");
    };

    audioRef.current = audio;
    playingRef.current = true;
    setPlaying(true);
    audio.onended = () => {
      if (audioRef.current !== audio) return;
      audioRef.current = null;
      playingRef.current = false;
      setPlaying(false);
    };
    audio.onerror = fail;
    void audio.play().catch(fail);
  }

  return {
    result,
    searching,
    playing,
    changeKind: clear,
    clear,
    search,
    playPronunciation,
  };
}
