#!/usr/bin/env python3
"""Generate a small deterministic, sample-free ambient music bed for the M25 fictional campaign."""
import argparse
import math
import struct
import wave
from pathlib import Path


RATE = 48_000
DURATION = 15.0


def render(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    count = round(RATE * DURATION)
    pad = (73.416, 110.0, 146.832, 220.0, 293.665)
    notes = (392.0, 440.0, 523.251, 440.0, 349.228)
    payload = bytearray()
    phases = tuple((i * 0.31) for i in range(len(pad)))
    for frame in range(count):
        t = frame / RATE
        fade = min(1.0, t / 0.8, (DURATION - t) / 0.9)
        left = right = 0.0
        for i, frequency in enumerate(pad):
            voice = math.sin(2 * math.pi * frequency * t + phases[i]) * 0.022
            pan = (-0.22, 0.22, -0.12, 0.12, 0.0)[i]
            left += voice * (1 - pan)
            right += voice * (1 + pan)
        beat = 1.25
        note_index = int(t / beat)
        note_time = t - note_index * beat
        if note_time < 0.34:
            envelope = math.exp(-note_time * 8.0) * min(1.0, note_time / 0.012)
            tone = math.sin(2 * math.pi * notes[note_index % len(notes)] * note_time)
            overtone = math.sin(2 * math.pi * notes[note_index % len(notes)] * 2 * note_time)
            bell = (tone * 0.035 + overtone * 0.008) * envelope
            left += bell * 0.86
            right += bell * 1.14
        for channel in (left * fade, right * fade):
            sample = max(-0.8, min(0.8, channel))
            payload.extend(struct.pack("<h", round(sample * 32767)))
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(payload)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    render(args.output)
    print(f"Generated original deterministic ambient bed: {args.output} ({DURATION:.2f}s, {RATE} Hz, stereo PCM16)")


if __name__ == "__main__":
    main()
