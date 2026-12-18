# Builds one TTS prompt per (episode, speaker): all lines joined with long pauses.
# Writes batches/<ep>__<who>.json with the line indices, prints the prompts.
import json, sys, os, re
ACCENT = {w: "[strong Berlin accent] " for w in ("kalle", "manne", "dennis", "gisela", "mandy")}
ep = json.load(open(sys.argv[1]))
os.makedirs("audio/batches", exist_ok=True)
by = {}
for i, l in enumerate(ep["lines"]):
    t = l["tts"] if l["tts"].startswith("[") else "[casual] " + l["tts"]
    by.setdefault(l["who"], []).append((i, ACCENT.get(l["who"], "") + t))
for who, ls in by.items():
    prompt = "\n[long pause]\n".join(t for _, t in ls)
    json.dump({"ep": ep["id"], "who": who, "lines": [i for i, _ in ls], "prompt": prompt},
              open(f"audio/batches/{ep['id']}__{who}.json", "w"), ensure_ascii=False, indent=1)
    print("=====", who, len(ls), "lines", len(prompt), "chars")
