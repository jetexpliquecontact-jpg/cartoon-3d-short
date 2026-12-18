# Build voice/words.json ([{w, s, e, p?}] in seconds, p = trailing punctuation; the format audio/*.py and story.ts read) from whisper-cli output.
# usage: python3 scripts/words_from_whisper.py voice/whisper.json voice/voice.wav voice/words.json [fixes.json]
#   whisper.json: `whisper-cli -l fr -ml 1 -sow -oj` (one segment per word)
#   fixes.json:   [{"from": ["Jim", "Lee"], "to": ["Gimli"]}, ...]: mis-heard word runs -> the script's words; the
#                 run's time span is shared out by word length
# Word edges are then snapped to real silences (ffmpeg silencedetect): whisper stretches words across pauses.
import json, re, subprocess, sys

src, wav, out = sys.argv[1:4]
fixes = json.load(open(sys.argv[4], encoding="utf-8")) if len(sys.argv) > 4 else []

words = []
for seg in json.load(open(src, encoding="utf-8"))["transcription"]:
    t = seg["text"].strip()
    s, e = seg["offsets"]["from"] / 1000, seg["offsets"]["to"] / 1000
    if not re.search(r"\w", t):  # punctuation-only token: belongs to the previous word
        if words: words[-1]["e"] = max(words[-1]["e"], e); words[-1]["p"] += t
        continue
    tail = re.search(r"[^\w']+$", t)
    words.append({"w": re.sub(r"^[^\w]+|[^\w']+$", "", t), "s": s, "e": e, "p": tail.group(0).strip() if tail else ""})


def norm(w): return w.lower()


for fx in fixes:
    a, b, i = [norm(w) for w in fx["from"]], fx["to"], 0
    while i <= len(words) - len(a):
        if [norm(w["w"]) for w in words[i:i + len(a)]] == a:
            s, e = words[i]["s"], words[i + len(a) - 1]["e"]
            tot, acc, new = sum(len(w) for w in b), 0, []
            for w in b:
                new.append({"w": w, "s": s + (e - s) * acc / tot, "e": s + (e - s) * (acc + len(w)) / tot, "p": ""})
                acc += len(w)
            new[-1]["p"] = words[i + len(a) - 1]["p"]  # keep the run's trailing punctuation
            words[i:i + len(a)] = new
            i += len(b)
        else:
            i += 1

log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", wav, "-af", "silencedetect=noise=-40dB:d=0.15", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
for a, b in zip(starts, ends):
    for w in words:
        if w["s"] < a < w["e"] <= b + 0.05: w["e"] = a          # word runs on into the pause
        if a - 0.05 <= w["s"] < b < w["e"]: w["s"] = b          # word starts inside the pause
for i in range(1, len(words)):  # no overlaps
    words[i]["s"] = max(words[i]["s"], words[i - 1]["e"])
    words[i]["e"] = max(words[i]["e"], words[i]["s"] + 0.04)

# p = punctuation right after the word (".", ",", "!"...): the on-screen captions break their lines there
json.dump([{"w": w["w"], "s": round(w["s"], 3), "e": round(w["e"], 3), **({"p": w["p"]} if w["p"] else {})} for w in words], open(out, "w", encoding="utf-8"),
          ensure_ascii=False, indent=0)
print(f"{len(words)} words, {words[0]['s']:.2f}-{words[-1]['e']:.2f} s -> {out}")
