"use client";
import { useEffect, useRef, useState } from "react";
import type { Segment } from "@/lib/types";

export default function useTranscriptSpeech(
  segments: Segment[],
  duration: number,
) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const speakers = [...new Set(segments.map((segment) => segment.speaker))];
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    function load() {
      const all = window.speechSynthesis.getVoices();
      const natural = all.filter(
        (v) =>
          /^en[-_]/i.test(v.lang) &&
          !/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Junior|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Kathy|Princess|Ralph/i.test(
            v.name,
          ),
      );
      function quality(v: SpeechSynthesisVoice) {
        if (/Natural|Neural|Premium|Enhanced/i.test(v.name)) return 0;
        if (/Google.*English|Microsoft.*Online/i.test(v.name)) return 1;
        if (
          /Samantha|Daniel|Karen|Moira|Tessa|Alex|Serena|Arthur/i.test(v.name)
        )
          return 2;
        return 3;
      }
      const ranked = natural.sort(
        (a, b) => quality(a) - quality(b) || a.name.localeCompare(b.name),
      );
      const unique = ranked.filter(
        (voice, index) =>
          ranked.findIndex(
            (v) =>
              v.name.replace(/\s*\((Enhanced|Premium|Compact)\)/gi, "") ===
              voice.name.replace(/\s*\((Enhanced|Premium|Compact)\)/gi, ""),
          ) === index,
      );
      setVoices(unique);
    }
    const frame = requestAnimationFrame(load);
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      cancelAnimationFrame(frame);
      window.speechSynthesis.removeEventListener("voiceschanged", load);
    };
  }, []);
  function voiceFor(speaker: string) {
    return (
      voices.find((voice) => voice.voiceURI === choices[speaker]) ||
      voices[speakers.indexOf(speaker) % voices.length]
    );
  }
  function chooseVoice(speaker: string, voice: string) {
    stop();
    setChoices((current) => ({ ...current, [speaker]: voice }));
  }
  const progressTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const position = useRef(0);
  const generation = useRef(0);
  const speaking = useRef(false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const available = () =>
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;
  function clearProgress() {
    if (progressTimer.current !== null) clearInterval(progressTimer.current);
    progressTimer.current = null;
  }
  function stop() {
    clearProgress();
    generation.current += 1;
    speaking.current = false;
    if (available()) window.speechSynthesis.cancel();
    utterance.current = null;
    setPlaying(false);
  }
  function update(value: number) {
    position.current = value;
    setTime(value);
  }
  function speak(value: number) {
    if (!available()) {
      setError("Spoken playback is unavailable in this browser.");
      return;
    }
    stop();
    setError("");
    const run = generation.current;
    speaking.current = true;
    setPlaying(true);
    function next(at: number) {
      if (run !== generation.current) return;
      const segment = segments.find((s) => s.end_seconds > at);
      if (!segment) {
        update(duration);
        speaking.current = false;
        setPlaying(false);
        return;
      }
      const length = Math.max(0.1, segment.end_seconds - segment.start_seconds);
      const offset = Math.min(
        segment.text.length - 1,
        Math.max(
          0,
          Math.floor(
            ((at - segment.start_seconds) / length) * segment.text.length,
          ),
        ),
      );
      const remainder = segment.text.slice(offset);
      // Short utterances keep playback reliable for long imported transcripts.
      const end =
        remainder.length > 200
          ? Math.max(1, remainder.lastIndexOf(" ", 200))
          : remainder.length;
      const text = remainder.slice(0, end);
      const speech = new SpeechSynthesisUtterance(text);
      utterance.current = speech;
      const voice = voiceFor(segment.speaker);
      speech.pitch = 1;
      speech.rate = 0.96;
      speech.volume = 1;
      if (voice) {
        speech.voice = voice;
        speech.lang = voice.lang;
      }
      const start =
        segment.start_seconds + (offset / segment.text.length) * length;
      update(start);
      const finish =
        segment.start_seconds + ((offset + end) / segment.text.length) * length;
      const words = text.trim().split(/\s+/).length;
      let charactersPerSecond =
        text.length / Math.max(0.4, words / ((155 * speech.rate) / 60));
      let anchorCharacter = 0;
      let anchorTime = 0;
      let started = false;
      const startProgress = () => {
        if (started || run !== generation.current) return;
        started = true;
        anchorTime = performance.now();
        clearProgress();
        // Some voices omit boundary events. Interpolate progress between events,
        // and use the utterance end event as the authoritative completion.
        progressTimer.current = setInterval(() => {
          if (run !== generation.current) return;
          const characters = Math.min(
            end * 0.98,
            anchorCharacter +
              ((performance.now() - anchorTime) / 1000) * charactersPerSecond,
          );
          const progress =
            segment.start_seconds +
            ((offset + characters) / segment.text.length) * length;
          update(Math.max(position.current, Math.min(finish, progress)));
        }, 50);
      };
      speech.onstart = startProgress;
      speech.onboundary = (event) => {
        if (run !== generation.current) return;
        startProgress();
        const character = Math.max(0, Math.min(end, event.charIndex));
        if (character > 0 && event.elapsedTime > 0)
          charactersPerSecond = character / event.elapsedTime;
        anchorCharacter = character;
        anchorTime = performance.now();
        update(
          Math.max(
            position.current,
            segment.start_seconds +
              ((offset + character) / segment.text.length) * length,
          ),
        );
      };
      speech.onend = () => {
        if (run !== generation.current) return;
        clearProgress();
        const nextOffset = offset + end;
        const nextTime =
          nextOffset >= segment.text.length
            ? segment.end_seconds
            : segment.start_seconds +
              (nextOffset / segment.text.length) * length;
        next(nextTime + 0.0001);
      };
      speech.onerror = (event) => {
        if (run !== generation.current) return;
        clearProgress();
        speaking.current = false;
        setPlaying(false);
        if (event.error !== "canceled" && event.error !== "interrupted")
          setError(
            "Voice playback failed. Check your browser’s voice settings and try again.",
          );
      };
      window.speechSynthesis.speak(speech);
    }
    next(value >= duration ? 0 : value);
  }
  function seek(value: number) {
    const resume = speaking.current;
    stop();
    update(value);
    if (resume && value < duration) speak(value);
  }
  function toggle() {
    if (speaking.current) stop();
    else speak(position.current);
  }
  useEffect(
    () => () => {
      generation.current += 1;
      if (progressTimer.current !== null) clearInterval(progressTimer.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window)
        window.speechSynthesis.cancel();
    },
    [],
  );
  return {
    time,
    playing,
    error,
    seek,
    toggle,
    voices,
    speakers,
    voiceFor,
    chooseVoice,
  };
}
