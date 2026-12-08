"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { EntryKindField } from "@/components/app/new-word/entry-kind-field";
import { LookupQueryField } from "@/components/app/new-word/lookup-query-field";
import { LookupResults } from "@/components/app/new-word/lookup-results";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildLookupLinks, fetchPronunciation } from "@/lib/word-lookup";
import type { EntryKind, SearchResult } from "@/types";

export function NewWordForm() {
  const [kind, setKind] = useState<EntryKind>("word");
  const [query, setQuery] = useState("");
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

  function changeKind(next: EntryKind) {
    requestId.current += 1;
    setKind(next);
    setResult(null);
    setSearching(false);
    stopAudio();
  }

  async function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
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

  const trimmed = query.trim();

  return (
    <Card>
      <CardHeader>
        <CardTitle>New words</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSearch} className="flex flex-col gap-4">
          <EntryKindField kind={kind} onChange={changeKind} />
          <LookupQueryField kind={kind} value={query} onChange={setQuery} />
          <Button
            type="submit"
            disabled={!trimmed || searching}
            className="h-11 w-full sm:w-auto"
          >
            Search
          </Button>
        </form>

        {result ? (
          <LookupResults
            result={result}
            playing={playing}
            onPlay={playPronunciation}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}
