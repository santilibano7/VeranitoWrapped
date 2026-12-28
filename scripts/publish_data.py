"""Proyección mínima para la aplicación. Falla si la curaduría perdió sus referencias."""

from analyze import OUT, ROOT, save
from datetime import datetime
import json, re, hashlib
from types import SimpleNamespace
from bonus import bonus


def load(name):
    return json.loads((OUT / name).read_text(encoding="utf8"))


data = load("stats.json")
year = data["year"]
art = SimpleNamespace(**load(f"editorial_{year}.json"))
digest = hashlib.sha256((ROOT / "chat.txt").read_bytes()).hexdigest()
if digest != data["source"]:
    raise ValueError("Volvé a correr analyze.py")
rows = {
    i: (t, n, s)
    for i, t, n, s in map(json.loads, (OUT / "index.jsonl").read_text(encoding="utf8").split("\n")[:-1])
}
renames = {i: (t, n, s) for i, t, n, s in load("discovery.json")["renames"]}
source = rows | renames
# Evitar que una reexportación desplace una línea y revele otro texto por accidente.
ids = {i for p in art.PROFILES.values() for i in p[5] + p[7] + [p[8]]}
ids.update(i for _, _, refs in art.MONTHS for i in refs)
ids.update(art.TITLES + art.FINAL + art.EVIDENCE)
payload = {i: source[i] for i in sorted(ids)}
fingerprint = hashlib.sha256(json.dumps(payload, ensure_ascii=False).encode()).hexdigest()
if fingerprint != art.FINGERPRINT:
    raise ValueError(
        f"Revisá los originales y las referencias antes de aprobar el nuevo FINGERPRINT {fingerprint}"
    )


def nick(name):
    first = name.split()[0]
    return art.NAMES.get(first, first)


def quote(i):
    stamp, name, text = rows[i]
    assert len(text) < 140 and not re.search(r"https?://|@\S|[0-9]{7}|omitid|editó", text), i
    return dict(line=i, stamp=stamp, name=nick(name), text=text)


def peak(counter):
    return max(counter, key=counter.get)


def trace(ids):
    return [dict(line=i, date=source[i][0]) for i in ids]


group = data["stats"]["group"]
people = []
audit = {}
for name, stats in data["stats"].items():
    if name == "group":
        continue
    who = nick(name)
    title, desc, pattern, label, story, lines, end, extra, quiz = art.PROFILES[who]
    hits = [i for i, (_, _, text) in rows.items() if re.search(pattern, text, re.I)]
    mine = [i for i in hits if rows[i][1] == name]
    assert mine and all(rows[i][1] == name for i in lines + [quiz])
    pair = peak(stats["after"])
    audit[who] = dict(story=story, evidence=trace(lines + extra + [quiz]), pattern=pattern, hits=mine)
    question, number, detail, refs = bonus(
        art.BONUS[who], {i: (t, s) for i, (t, n, s) in rows.items() if n == name}, stats["counts"]
    )
    audit[who]["bonus"] = dict(question=question, number=number, evidence=trace(refs))
    people.append(
        dict(
            name=who,
            full=name,
            bonus=dict(question=question, number=number, detail=detail),
            total=stats["counts"]["messages"],
            days=len(stats["dates"]),
            hour=int(peak(stats["hours"])),
            after=nick(pair),
            turns=stats["after"][pair],
            peak=peak(stats["dates"]),
            peakTotal=max(stats["dates"].values()),
            title=title,
            desc=desc,
            value=len(mine),
            denominator=len(hits),
            label=label,
            story=story,
            quotes=list(map(quote, lines)),
            end=end,
            quiz=quote(quiz),
            audio=stats["counts"]["audio"],
            stickers=stats["counts"]["sticker"],
            polls=stats["counts"]["polls"],
            first=stats["counts"].get("first", 0),
        )
    )
people.sort(key=lambda p: -p["total"])
assert len(set(p["name"] for p in people)) == len(art.PROFILES) == len(people)
assert sum(x["total"] for x in people) == sum(data["months"].values()) == len(rows)
months = []
for j, (headline, desc, ids) in enumerate(art.MONTHS, 1):
    assert any(int(source[i][0][5:7]) == j for i in ids)
    months.append(dict(headline=headline, desc=desc, total=data["months"][str(j)]))
titles = [dict(name=renames[i][2].split('"')[1], stamp=renames[i][0]) for i in art.TITLES]
seconds = int(
    (
        datetime.fromisoformat(titles[2]["stamp"]) - datetime.fromisoformat(titles[0]["stamp"])
    ).total_seconds()
)
games = [i for i, (_, _, s) in rows.items() if re.search(r"Veranito Games #\d+", s)]
dates = sorted(group["dates"].items(), key=lambda x: -x[1])
vocab = []
for term, pattern in art.VOCAB:
    found = [t for t, _, s in rows.values() if re.search(pattern, s, re.I)]
    vocab.append(dict(term=term, count=len(found), first=found[0], last=found[-1]))
public = dict(
    copy=art.COPY,
    vocab=vocab,
    year=year,
    cutoff=data["cutoff"],
    people=people,
    total=len(rows),
    months=months,
    days=len(dates),
    records=dates[:2],
    hour=int(peak(group["hours"])),
    titles=titles,
    changes=len(renames),
    seconds=seconds,
    emoji=list(group["emoji"].items())[:6],
    green=sum(rows[i][2].count("🟩") for i in games),
    games=len(games),
    final=list(map(quote, art.FINAL)),
)
save(
    "semantic.json",
    dict(
        profiles=audit,
        months=[(h, d, trace(ids)) for h, d, ids in art.MONTHS],
        renames=trace(art.TITLES),
        final=trace(art.FINAL + art.EVIDENCE[2:]),
        games=games,
    ),
)
# Los números de línea son solo para auditoría local.
for p in people:
    for q in p["quotes"] + [p["quiz"]]:
        q.pop("line")
for q in public["final"]:
    q.pop("line")
timeline_file = f"timeline_{year}.json"
if (OUT / timeline_file).exists():
    public["timeline"] = load(timeline_file)
body = json.dumps(public, ensure_ascii=False, separators=(",", ":")).encode("utf8")
if getattr(art, "FILTER", None) and re.search(art.FILTER, body.decode(), re.I):
    raise ValueError("La selección contiene una expresión excluida")
if len(body) > 65536:
    raise ValueError("Selección demasiado grande para Secret Manager")
(OUT / "wrapped.json").write_bytes(body)
print(f"Selección lista. {len(people)} perfiles, {len(body)} bytes, huella verificada.")
