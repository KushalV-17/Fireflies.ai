"use client";
import { useEffect, useRef } from "react";
const media = "https://fireflies.ai/api/media/file/";
export default function FredAnimation({ small = false }: { small?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const name = small
    ? "notetaker-night-sky-fred-wave"
    : "hero-night-sky-panel-desktop-v2";
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      if (preference.matches) video.current?.pause();
      else video.current?.play().catch(() => {});
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  return (
    <video
      ref={video}
      className={small ? "reference-fred-small" : "reference-fred-panel"}
      muted
      loop
      playsInline
      preload="metadata"
      poster={
        media +
        (small
          ? name + "-poster.webp"
          : "hero-night-sky-panel-poster-v2.webp") +
        "?prefix=payload"
      }
      aria-label={
        small ? "Fred waving" : "Fred surrounded by floating app tiles"
      }
    >
      <source src={media + name + ".webm?prefix=payload"} type="video/webm" />
      <source src={media + name + ".mp4?prefix=payload"} type="video/mp4" />
    </video>
  );
}
