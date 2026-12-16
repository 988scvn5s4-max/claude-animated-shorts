# Picture timeline of "The Emu War" mirrored (read-only) from src/videos/emu/story.ts + cast.ts, so sounds land on frames.
import json
FPS = 30
TOTAL = 2070
DUR = TOTAL / FPS            # 69.0 s
fr = lambda f: f / FPS
_S = [0, 168, 207, 360, 480, 608, 760, 885, 1000, 1060, 1110, 1281, 1335, 1385, 1505, 1680, 1880, 1968, TOTAL]
SHOT = {i + 1: (fr(_S[i]), fr(_S[i + 1])) for i in range(18)}
LIGHT = {i: ("golden" if i in (8, 9, 14, 15, 17, 18) else "day") for i in SHOT}
FLASH = fr(207)
FENCE_T = 14.95


def words(path):
    return json.load(open(path, encoding="utf-8"))
