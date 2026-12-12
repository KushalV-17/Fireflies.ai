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
  const position = useRef(0);
  const generation = useRef(0);
  const speaking = useRef(false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const available = () =>
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window;
  function stop() {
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
      const voice = window.speechSynthesis.getVoices().find((v) => v.default);
      if (voice) {
        speech.voice = voice;
        speech.lang = voice.lang;
      }
      const start =
        segment.start_seconds + (offset / segment.text.length) * length;
      update(start);
      speech.onboundary = (event) => {
        if (run === generation.current)
          update(
            segment.start_seconds +
              ((offset + event.charIndex) / segment.text.length) * length,
          );
      };
      speech.onend = () => {
        if (run !== generation.current) return;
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
      if (typeof window !== "undefined" && "speechSynthesis" in window)
        window.speechSynthesis.cancel();
    },
    [],
  );
  return { time, playing, error, seek, toggle };
}
