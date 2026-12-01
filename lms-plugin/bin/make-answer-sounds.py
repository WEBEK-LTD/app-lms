#!/usr/bin/env python3
# Usage: python3 bin/make-answer-sounds.py assets/sounds
# Generates the two default answer sounds: short sine tones with soft fades.
import math, struct, wave, sys
out = sys.argv[1]
RATE = 22050
def tone(notes, path):
    frames = []
    for freq, dur in notes:
        n = int(RATE * dur)
        for i in range(n):
            t = i / RATE
            env = min(1, i / (RATE * 0.01)) * min(1, (n - i) / (RATE * 0.06))
            v = 0.32 * env * (math.sin(2 * math.pi * freq * t) + 0.25 * math.sin(4 * math.pi * freq * t)) / 1.25
            frames.append(struct.pack('<h', int(v * 32767)))
    w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
    w.writeframes(b''.join(frames)); w.close()
tone([(880, 0.09), (1318.5, 0.16)], out + '/right.wav')   # A5 then E6: a bright "ding-ding"
tone([(311.1, 0.12), (233.1, 0.2)], out + '/wrong.wav')   # E-flat4 then B-flat3: a low falling "bum-bum"
