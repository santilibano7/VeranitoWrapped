"""Procesamiento local de la exportación iOS en castellano."""

import datetime as dt
import json, re, hashlib, sys
from collections import Counter, defaultdict
from pathlib import Path
import regex

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "private"
YEAR = int(sys.argv[1]) if len(sys.argv) > 1 else 2026
OUT.mkdir(exist_ok=True)
HEADER = re.compile(r"^\u200e?\[(\d\d?)/(\d\d?)/(\d\d), (\d\d):(\d\d):(\d\d)\] ([^:\n]+): ?(.*)")
MEDIA = re.compile(
    r"\u200e(?:(audio|imagen|video|sticker|gif|documento|tarjeta de contacto|contacto)s? omitid[oa]s?|se omitió la (nota de video))",
    re.I,
)
LOW = re.compile(r"[\u200e\u200f\u2066-\u2069\u2060]")
URL = re.compile(r"https?://\S+|www\.\S+", re.I)
WORD = re.compile(r"[a-záéíóúüñ]+")
EMO = regex.compile(r"(?=\p{Extended_Pictographic}|\p{Regional_Indicator})\X")
LAUGH = re.compile(r"\b[ajshk]*j[ajshk]*j[ajshk]*\b", re.I)
STOP = set(
    "que los las del por con como pero mas más para una ese esa esta esto este eso acá sos así asi tengo está estoy hay era ahí tan todo ser muy fue porque cuando bien son también todo todos tienen hace ahora algo tipo nada cada como acá sino vos por qué hay uno hasta para hoy como ver jaja una sea igual jajaja jajajaja como eso eso re por del con más para pero las cómo jajajajaja yo lo de la el se si no me un en a es y al te le mi tu q se va ya qué le ni jajaj jajajaja jajajaj jajajajaj jajajajaja jajajajajaja".split()
)


def save(file, obj):
    (OUT / file).write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf8")


def read():
    record = None
    with (ROOT / "chat.txt").open(encoding="utf-8-sig") as f:
        for number, line in enumerate(f, 1):
            match = HEADER.match(line)
            if match:
                if record:
                    yield record
                d, m, y, h, mi, s = map(int, match.groups()[:6])
                record = [
                    number,
                    dt.datetime(2000 + y, m, d, h, mi, s),
                    match[7].strip("\u200e"),
                    match[8],
                ]
            else:
                if record is None:
                    raise ValueError(f"Cabecera inválida en {number}")
                record[3] += "\n" + line.rstrip("\n")
        if record:
            yield record


def classify(n, t):
    if n == "Meta AI":
        return "bot"
    if n == "Tú" or n.startswith("Veranito "):
        return "system"
    if not t.strip():
        return "empty"
    if t.startswith(
        (
            "\u200eEliminaste este",
            "\u200eSe eliminó este",
            "\u200eUn admin.",
            "\u200eEsperando el mensaje",
        )
    ):
        return "deleted"
    if MEDIA.search(t) or t.startswith(
        ("\u200eENCUESTA:", "\u200eUbicación:", "\u200eFollow ", "\u200e¡Echa ", "\u200eOpen ")
    ):
        return "message"
    if t.startswith("\u200e") and not t.startswith("\u200e<Se editó"):
        return "system"
    return "message"


def top(c, k=10):
    return dict(c.most_common(k))


def distinctive(part, all_, k=10, minimum=4):
    return dict(
        sorted(
            (
                (w, x)
                for w, x in part.items()
                if x >= minimum and w not in STOP and len(w) > 2 and not LAUGH.fullmatch(w)
            ),
            key=lambda p: p[1] ** 0.65 * (p[1] / all_[p[0]]) ** 1.35,
            reverse=True,
        )[:k]
    )


if __name__ == "__main__":
    years = defaultdict(Counter)
    history = defaultdict(Counter)
    rows = []
    stats = {}
    editorial = OUT / f"editorial_{YEAR}.json"
    pattern = json.loads(editorial.read_text(encoding="utf8")).get("FILTER") if editorial.exists() else None
    redact = re.compile(pattern, re.I) if pattern else None
    titles = []
    for line, time, name, t in read():
        kind = classify(name, t)
        years[time.year][kind] += 1
        if time.year == YEAR:
            # Conservar el envío y su autor aunque se omita una expresión del índice.
            if redact:
                t = redact.sub("…", t)
            if kind == "system" and re.search(
                "cambió el nombre del grupo|Cambiaste el nombre del grupo", t
            ):
                titles.append([line, time.isoformat(), name, t])
            if kind == "message":
                rows.append((time, line, name, t))
        if kind == "message":
            history[time.year][name] += 1
    rows.sort()
    people = history[YEAR].most_common()
    words = defaultdict(Counter)
    phrases = defaultdict(Counter)
    emojis = defaultdict(Counter)
    weeks = defaultdict(Counter)
    days = defaultdict(Counter)
    months = defaultdict(Counter)
    counts = defaultdict(Counter)
    times = defaultdict(Counter)
    dates = defaultdict(Counter)
    pairs = defaultdict(Counter)
    reactions = defaultdict(list)
    with (OUT / "index.jsonl").open("w", encoding="utf8") as out:
        for i, (time, line, name, t) in enumerate(rows):
            day = time.date().isoformat()
            media = MEDIA.search(t)
            clean = (
                LOW.sub("", URL.sub("", MEDIA.sub("", t)))
                .replace("<Se editó este mensaje.>", "")
                .strip()
            )
            if clean.startswith("ENCUESTA:"):
                clean = clean.split("OPCIÓN:")[0].replace("ENCUESTA:", "").strip()
            tokens = WORD.findall(clean.lower())
            bigrams = [" ".join(b) for b in zip(tokens, tokens[1:])]
            icons = EMO.findall(clean)
            for who in (name, "group"):
                words[who].update(tokens)
                phrases[who].update(bigrams)
                emojis[who].update(icons)
                dates[who][day] += 1
                times[who][time.hour] += 1
                c = counts[who]
                c["messages"] += 1
                c["words"] += len(tokens)
                if media:
                    c[(media[1] or media[2]).lower()] += 1
                if URL.search(t):
                    c["links"] += 1
                if t.startswith("\u200eENCUESTA:"):
                    c["polls"] += 1
                if "?" in clean:
                    c["questions"] += 1
                if LAUGH.search(clean):
                    c["laugh"] += 1
                if 0 <= time.hour < 6:
                    c["night"] += 1
                if i == 0 or rows[i - 1][0].date() != time.date():
                    c["first"] += 1
            if i and rows[i - 1][2] != name and (time - rows[i - 1][0]).total_seconds() <= 90:
                pairs[name][rows[i - 1][2]] += 1
            for bucket in [weeks[time.strftime("%W")], days[day], months[time.month]]:
                bucket.update(tokens)
            if 17 < len(clean) < 110 and not LAUGH.search(clean):
                laughs = {
                    n
                    for stamp, _, n, s in rows[i + 1 : i + 14]
                    if n != name and (stamp - time).total_seconds() <= 80 and LAUGH.search(s)
                }
                if len(laughs) >= 2:
                    reactions[name].append((len(laughs), line))
            out.write(json.dumps([line, time.isoformat(), name, t], ensure_ascii=False) + "\n")
    for who in ["group"] + list(history[YEAR]):
        stats[who] = dict(
            counts=counts[who],
            hours=times[who],
            dates=dates[who],
            after=pairs[who],
            emoji=top(emojis[who], 20),
            words=top(words[who], 100),
            phrases=top(phrases[who], 80),
            signature=distinctive(words[who], words["group"], 50),
            expressions=distinctive(phrases[who], phrases["group"], 50),
        )
    save(
        "stats.json",
        dict(
            year=YEAR,
            source=hashlib.sha256((ROOT / "chat.txt").read_bytes()).hexdigest(),
            years=years,
            history=history,
            cutoff=rows[-1][0].isoformat(),
            stats=stats,
            months={m: sum(v for d, v in dates["group"].items() if int(d[5:7]) == m) for m in months},
        ),
    )
    save(
        "discovery.json",
        dict(
            renames=titles,
            reactions={n: sorted(r, reverse=True) for n, r in reactions.items()},
            **{
                key: {p: distinctive(c, words["group"], 18, 3) for p, c in period.items()}
                for key, period in [("weeks", weeks), ("months", months), ("days", days)]
            },
        ),
    )
    print(years, people, len(titles), dates["group"].most_common(8), len(dates["group"]))
