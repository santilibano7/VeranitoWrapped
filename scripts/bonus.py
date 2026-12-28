"""Reglas reproducibles para las preguntas definidas en el guion local."""

import re


def bonus(spec, messages, stats):
    kind, arg, question, template, *quotes = spec
    lines = []
    total = 0
    if kind == "stat":
        value = stats[arg]
    elif kind == "document":
        line, pattern, *extra = arg
        lines = [line, *extra]
        value = len(re.findall(pattern, messages[line][1]))
    else:
        pattern = re.compile(arg[0] if kind == "before" else arg, re.I)
        hits = {i: pattern.findall(s) for i, (_, s) in messages.items() if pattern.search(s)}
        if not hits:
            raise ValueError("Sin coincidencias para la pregunta personal")
        lines = list(hits)
        total = sum(map(len, hits.values()))
        if kind == "score":
            best = max(hits, key=lambda i: int(hits[i][0]))
            lines = [best]
            value = int(hits[best][0])
        elif kind == "matches":
            value = len(hits)
        elif kind == "repetitions":
            value = max(map(len, hits.values()))
        elif kind == "total":
            value = total
        elif kind == "before":
            value = sum(int(messages[i][0][11:13]) < arg[1] for i in hits)
        else:
            raise ValueError(f"Regla desconocida {kind}")
    quote = messages[quotes[0]][1] if quotes else ""
    return question, value, template.format(quote=quote, count=len(lines), total=total), lines
