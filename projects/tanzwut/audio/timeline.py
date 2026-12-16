# Picture timeline of "Die Tanzwut / The Dancing Plague of 1518", mirrored (read-only) from src/videos/tanz/story.ts,
# so sounds land on frames.
import json
FPS = 30
TOTAL = 2265
DUR = TOTAL / FPS            # 75.5 s
fr = lambda f: f / FPS
_S = [0, 112, 235, 352, 378, 399, 436, 475, 572, 628, 671, 815, 885, 960, 995, 1040, 1103, 1148, 1213, 1243, 1272, 1336,
      1376, 1420, 1480, 1542, 1608, 1680, 1720, 1786, 1880, 1955, 1992, 2027, 2090, TOTAL]
SHOT = {i + 1: (fr(_S[i]), fr(_S[i + 1])) for i in range(35)}
VT = dict(dance=6.95, noMusic=7.84, noReason=8.9, doesntStop=10.67, hours=11.79, feet=13.31, keeps=14.53, week=15.84,
          summer=19.09, hundreds=21.4, squares=22.36, heat=23.87, begging=25.18, still=26.15, physicians=27.44,
          diagnosis=29.87, hotBlood=31.3, cure=32.28, more=33.21, dancing=33.99, council=34.83, stage=37.11, hired=38.59,
          pipers=40.78, drummers=41.75, pro=42.73, it=44.52, didNot=45.02, joined=46.14, collapsed=47.54, uturn=49.4,
          music=51.39, banned=53.01, mountains=53.84, shrine=56.03, shoes=57.67, red=58.35, slowly=59.46, sept=60.25,
          faded=61.27, today=62.9, hysteria=65.74, bread=67.0, breaking=68.1, allWe=69.85, oneSummer=70.68, stras=72.24,
          end=73.83)
# voice lines (video time = raw + 0.25)
_RAW = [(0.25, 7.10), (7.59, 11.06), (11.54, 15.13), (15.59, 18.36), (18.84, 21.65), (22.11, 26.73), (27.19, 29.16),
        (29.62, 31.56), (32.03, 32.48), (32.96, 34.13), (34.58, 40.07), (40.53, 43.79), (44.27, 45.42), (45.89, 48.69),
        (49.15, 53.11), (53.59, 58.73), (59.21, 62.23), (62.65, 65.00), (65.49, 69.11), (69.60, 73.58)]
LINES = [(a + 0.25, b + 0.25) for a, b in _RAW]


def words(path=None):
    """speech spans; words.json if present, else one span per voice line"""
    try:
        return json.load(open(path, encoding="utf-8"))
    except Exception:
        return [dict(w=f"L{i + 1}", s=a, e=b) for i, (a, b) in enumerate(LINES)]
