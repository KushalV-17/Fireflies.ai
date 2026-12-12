import re


def parse_transcript(text: str, default_speaker: str) -> list[dict]:
    """Normalize plain text or WebVTT into non-overlapping spoken segments.

    VTT cue bodies can span lines. Plain text receives estimated timings, not
    transcription timings. Reject malformed VTT rather than inventing its timing.
    """
    segments = []
    if text.lstrip().startswith("WEBVTT"):
        blocks = re.split(r"\n\s*\n", text.strip().replace("\r\n", "\n"))
        for block in blocks:
            lines = block.strip().splitlines()
            if not lines or lines[0].startswith(("WEBVTT", "NOTE", "STYLE", "REGION")):
                continue
            timing_index = next((i for i, line in enumerate(lines) if "-->" in line), None)
            if timing_index is None:
                raise ValueError("Each VTT cue must have a timestamp")
            timing = lines[timing_index]
            times = re.findall(r"(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})", timing)
            if len(times) != 2:
                raise ValueError("Invalid VTT timestamp")
            if any(int(m) >= 60 or int(s) >= 60 for _, m, s, _ in times):
                raise ValueError("VTT minutes and seconds must be below 60")
            start, end = [
                int(h or 0) * 3600 + int(m) * 60 + int(s) + int(ms) / 1000 for h, m, s, ms in times
            ]
            if end <= start or (segments and start < segments[-1]["end_seconds"]):
                raise ValueError("Transcript timestamps must be ordered and non-overlapping")
            body = " ".join(lines[timing_index + 1 :]).strip()
            voice = re.match(r"<v\s+([^>]+)>(.*)", body)
            if voice:
                body = f"{voice[1]}: {voice[2]}"
            body = re.sub(r"<[^>]+>", "", body)
            if not body:
                raise ValueError("VTT cues must contain spoken text")
            segments.append(make_segment(body, default_speaker, len(segments), start, end))
    else:
        for line in text.splitlines():
            body = line.strip()
            if not body:
                continue
            if "-->" in body:
                raise ValueError("Timestamped imports must begin with WEBVTT")
            start = segments[-1]["end_seconds"] if segments else 0
            end = start + max(8, len(body.split()) * 0.55)
            segments.append(make_segment(body, default_speaker, len(segments), start, end))
    if not segments:
        raise ValueError("Transcript must contain spoken text")
    return segments


def make_segment(line, default_speaker, sequence, start, end):
    speaker, separator, body = line.partition(": ")
    if not separator or len(speaker) > 100 or not speaker.strip():
        speaker, body = default_speaker, line
    return dict(
        sequence=sequence,
        start_seconds=start,
        end_seconds=end,
        speaker=speaker.strip(),
        text=body.strip(),
    )
