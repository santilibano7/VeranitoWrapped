"""Pruebas contra el build aislado en loopback. No necesita servidor previo."""

import collections, hashlib, json, os, struct, subprocess, atexit
from urllib.request import urlopen
from urllib.error import HTTPError
from playwright.sync_api import sync_playwright
from analyze import OUT, ROOT, read, classify


def load(p):
    return json.loads(p.read_text(encoding="utf8"))


d = load(OUT / "wrapped.json")
s = load(OUT / "stats.json")
a = load(OUT / "semantic.json")
assert hashlib.sha256((ROOT / "chat.txt").read_bytes()).hexdigest() == s["source"]
counts = collections.Counter()
quotes = {q["text"] for q in d["final"]}
for p in d["people"]:
    quotes.update(q["text"] for q in p["quotes"] + [p["quiz"]])
for i, t, n, msg in read():
    if t.year != d["year"]:
        continue
    if classify(n, msg) == "message":
        counts[n] += 1
        quotes.discard(msg)
assert not quotes
assert counts == {p["full"]: p["total"] for p in d["people"]}
assert sum(counts.values()) == d["total"] == sum(m["total"] for m in d["months"])
assert len(a["profiles"]) == len(d["people"])
assert len(counts) == len(set(p["name"] for p in d["people"]))
assert d["cutoff"] == s["cutoff"]
assert d["green"] <= d["emoji"][0][1]
assert all(p["bonus"]["number"] > 0 for p in d["people"])
assert d["days"] == len(s["stats"]["group"]["dates"])
assert d["changes"] == len(load(OUT / "discovery.json")["renames"])
assert d["games"] == len(a["games"])
for f in (ROOT / "dist").rglob("*"):
    if not f.is_file():
        continue
    assert f.suffix in {".html", ".woff2", ".js", ".css", ".svg"} and f.stat().st_size < 250000
    assert not any(
        k in f.read_bytes()
        for k in [
            b"chat.txt",
            b"index.jsonl",
            *[p["quiz"]["text"].encode() for p in d["people"]],
            b"wa.me/",
            b"Los mensajes y las llamadas",
        ]
    )
print("Datos, citas y archivos del build OK")

server = subprocess.Popen(
    ["node", "infra/server.mjs"],
    cwd=ROOT,
    env={**os.environ, "PORT": "0", "K_SERVICE": ""},
    stdout=subprocess.PIPE,
    text=True,
)
atexit.register(server.terminate)
port = int(server.stdout.readline().split()[-1])
url = f"http://127.0.0.1:{port}/"
for path in ["chat.txt", "private/index.jsonl", "data.json", "AGENTS.md", "assets/../chat.txt"]:
    try:
        urlopen(url + path)
    except HTTPError as e:
        assert e.code == 404
    else:
        raise AssertionError(path)
assert "no-store" in urlopen(url).headers["Cache-Control"]
with urlopen(url + "wrapped.json") as result:
    assert "no-store" in result.headers["Cache-Control"] and json.load(result) == d
errors = []
cards = OUT / "cards"
cards.mkdir(exist_ok=True)
with sync_playwright() as pw:
    for engine, width, height in [
        ("chromium", 360, 740),
        ("webkit", 390, 844),
        ("chromium", 320, 568),
        ("webkit", 375, 667),
        ("chromium", 1366, 768),
    ]:
        browser = getattr(pw, engine).launch()
        page = browser.new_page(
            viewport={"width": width, "height": height},
            is_mobile=width < 800,
            has_touch=True,
            reduced_motion="reduce",
        )
        page.set_default_timeout(4000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on(
            "request",
            lambda request: (
                errors.append(request.url[:80])
                if request.url.startswith("http") and not request.url.startswith(url)
                else None
            ),
        )
        page.goto(url)
        page.wait_for_selector("[data-go=choose]")
        page.evaluate("document.fonts.ready")

        def click(action):
            page.locator(f'[data-go="{action}"]').first.evaluate("(b)=>b.click()")

        def size():
            return page.eval_on_selector(
                "main", "el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]"
            )

        overflow = {}

        def fit():
            w, h = size()
            assert w < 2, (w, width)
            if h > 2:
                key = page.locator("section").get_attribute("class")
                overflow[key] = max(h, overflow.get(key, 0))

        fit()
        page.locator("[data-go=info]").tap()
        assert page.locator("dialog").is_visible()
        click("close")
        if page.evaluate("typeof AudioContext==='function'"):
            page.locator("[data-go=sound]").tap()
            assert page.locator("[data-go=sound]").get_attribute("aria-label") == "Silenciar música"
            click("sound")
        else:
            assert not page.locator("[data-go=sound]").count()
        for j in list(range(len(d["people"]))) + [-1]:
            if j >= 0:
                click("choose")
                fit()
                click(f"p{j}")
            else:
                click("group")
            assert page.locator(".count").count()
            assert str(d["total"]) == page.locator("[data-value]").get_attribute("data-value")
            click("next")
            click("prev")
            click("menu")
            click("restart")
            while True:
                fit()
                kind = page.locator("section").get_attribute("class").split()[-1]
                if kind == "months" and j == 0:
                    for k in range(12):
                        click("m" + str(k))
                        fit()
                        assert page.locator(".news h3").inner_text() == d["months"][k]["headline"]
                if kind == "ranking" and j == 0:
                    for k in range(5):
                        page.select_option("select", str(k))
                        fit()
                        assert page.locator("li").count() == len(counts)
                if kind == "names" and j == 0:
                    for k in range(len(d["titles"])):
                        fit()
                        click("rename")
                if kind in ("emoji", "guess", "bonus"):
                    assert page.locator(".options button").count() == 4
                    click("a1")
                    fit()
                    assert page.locator(".win").count() == 1
                    click("next")
                    click("prev")
                    assert page.locator(".win").count() == 1
                if kind == "words":
                    for k in d["vocab"]:
                        click("word")
                        fit()
                if kind == "card":
                    break
                click("next")
            if width in (360, 390):
                with page.expect_download() as dl:
                    click("save")
                path = cards / dl.value.suggested_filename
                dl.value.save_as(path)
                assert struct.unpack(">II", path.read_bytes()[16:24]) == (1080, 1440)
                assert path.stat().st_size > 35000
            click("home")
        print(engine, width, height, "exceso vertical", overflow)
        assert not overflow, overflow
        if width == 360:
            page.emulate_media(reduced_motion="no-preference")
            page.reload()
            page.locator("[data-go=choose]").tap()
            page.locator("[data-go=p0]").tap()
            page.wait_for_timeout(1050)
            assert page.locator("[data-value]").inner_text().replace(".", "") == str(d["total"])
            page.evaluate("""() => {
          const root=document.querySelector('main')
          for(const [event,x] of [['touchstart',280],['touchend',40]]){
            const t=new Touch({identifier:42,target:root,clientX:x,clientY:200})
            root.dispatchEvent(new TouchEvent(event,{touches:[t],changedTouches:[t]}))
          }
        }""")
            assert page.locator(".self").count()
            page.keyboard.press("ArrowLeft")
            page.locator("[data-go=menu]").tap()
            click("choose")
            assert page.locator(".people").count()
        browser.close()
server.terminate()
server.wait()
assert not errors, errors
print("Navegación, interacciones, audio, PNG y red OK")
