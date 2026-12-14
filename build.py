"""Składa stronę do publikacji (docs/) z wersji roboczej.

Uruchomienie: python build.py

Skąd bierze się strona:
- docs/warianty/s3m/index.html     - strona główna (wersja robocza, edytowana ręcznie)  -> docs/index.html
- docs/warianty/s3m/ai/index.html  - podstrona o AI                                     -> docs/ai/index.html
- docs/warianty/assets/            - wspólne style, skrypt, logotypy, zdjęcia           -> docs/css, docs/js, docs/img
- src/pages/*.html + src/pages.json - proste podstrony (polityka prywatności, dziękuję, 404);
  nagłówek, stopkę i style dostają z podstrony o AI

Co skrypt dokłada do wersji roboczej: adresy plików bez /warianty/, tytuł bez dopisku roboczego,
znaczniki dla wyszukiwarek, Consent Mode + GTM, baner cookies, link "Ustawienia cookies" w stopce.
Usuwa przełącznik wersji i schowane (zakomentowane) fragmenty.

Folder docs/warianty/ NIE jest publikowany (.gitignore). Żeby wersja robocza miała historię w gicie,
skrypt zapisuje jej kopię w src/zrodlo/. Tej kopii nie edytuj - edytuj docs/warianty/s3m/.

Indeksowanie: INDEXING = True od 07.12.2026 (polecenie Michała przy pierwszej publikacji nowej strony).
"""
import json
import pathlib
import re
import shutil
import time

INDEXING = True

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
OUT = ROOT / "docs"
PROTO = OUT / "warianty" / "s3m"
ASSETS = OUT / "warianty" / "assets"
BASE_URL = "https://sztab-ads.pl"
GTM_ID = "GTM-KR2CGSWQ"
OG_IMAGE = BASE_URL + "/img/foto-biuro.webp"
DRAFT_TITLE_PREFIX = "S3 mieszana - "

SCHEMA = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": "SztabAds - Michał Sztabkowski",
    "url": BASE_URL + "/",
    "telephone": "+48517308750",
    "description": "Freelancer Google Ads. Kampanie dla sklepów internetowych i firm usługowych zoptymalizowane pod sprzedaż i leady.",
    "image": OG_IMAGE,
    "areaServed": "PL",
    "founder": {
        "@type": "Person",
        "name": "Michał Sztabkowski",
        "jobTitle": "Specjalista Google Ads",
    },
}

CONSENT_AND_GTM = """<script>
window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag('consent', 'default', {
    'ad_storage': 'denied',
    'ad_user_data': 'denied',
    'ad_personalization': 'denied',
    'analytics_storage': 'denied',
    'functionality_storage': 'denied',
    'personalization_storage': 'denied',
    'security_storage': 'granted',
    'wait_for_update': 500
});
</script>
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','%s');</script>""" % GTM_ID

GTM_NOSCRIPT = (
    '<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=%s" height="0" width="0" '
    'style="display:none;visibility:hidden"></iframe></noscript>' % GTM_ID
)
CC_CDN = "https://cdn.jsdelivr.net/gh/orestbida/cookieconsent@3.1.0/dist/"
FOOTER_POLICY = '<li><a href="/polityka-prywatnosci/">Polityka prywatności</a></li>'
FOOTER_COOKIES = '<li><a href="#" data-cc="show-preferencesModal">Ustawienia cookies</a></li>'

VERSION = str(int(time.time()))
used_assets = set()


def one(pattern, repl, text, what, flags=0):
    """Podmiana, która musi trafić dokładnie raz - inaczej build się zatrzymuje z czytelnym błędem."""
    new, n = re.subn(pattern, lambda m: repl(m) if callable(repl) else repl, text, flags=flags)
    assert n == 1, f"{what}: oczekiwano 1 wystąpienia, znaleziono {n}"
    return new


def strip_comments(html):
    """Usuwa komentarze HTML (schowane sekcje i notatki robocze), nie ruszając skryptów ani stylów."""
    parts = re.split(r"(<script\b.*?</script>|<style\b.*?</style>)", html, flags=re.S)
    return "".join(p if i % 2 else re.sub(r"[ \t]*<!--.*?-->", "", p, flags=re.S) for i, p in enumerate(parts))


def asset_url(match):
    name = match.group(1)
    used_assets.add(name)
    if name.endswith(".css"):
        return f"/css/{name}?v={VERSION}"
    if name.endswith(".js"):
        return f"/js/{name}?v={VERSION}"
    return f"/img/{name}"


def meta(html, name):
    m = re.search(r'<meta name="%s" content="([^"]*)">' % name, html)
    assert m, f"brak meta {name}"
    return m.group(1)


def finalize(html, path, robots, title=None, desc=None, schema=False, keep_preload=True):
    """Zamienia stronę w wersji roboczej na stronę do publikacji."""
    html = strip_comments(html)
    assert "<!--" not in re.sub(r"<script\b.*?</script>", "", html, flags=re.S), f"{path}: został komentarz HTML"

    if title is None:
        title = re.search(r"<title>(.*?)</title>", html, flags=re.S).group(1)
        if title.startswith(DRAFT_TITLE_PREFIX):
            title = title[len(DRAFT_TITLE_PREFIX):]
    if desc is None:
        desc = meta(html, "description")
    url = BASE_URL + path

    html = one(r"<title>.*?</title>", f"<title>{title}</title>", html, "title", flags=re.S)
    html = one(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', html, "description")
    head_extra = [
        f'<meta name="robots" content="{robots}">',
        f'<link rel="canonical" href="{url}">',
        '<meta property="og:locale" content="pl_PL">',
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="SztabAds">',
        f'<meta property="og:title" content="{title}">',
        f'<meta property="og:description" content="{desc}">',
        f'<meta property="og:url" content="{url}">',
        f'<meta property="og:image" content="{OG_IMAGE}">',
        '<meta name="twitter:card" content="summary">',
    ]
    if schema:
        head_extra.append('<script type="application/ld+json">' + json.dumps(SCHEMA, ensure_ascii=False) + "</script>")
    head_extra.append(CONSENT_AND_GTM)
    html = one(r'<meta name="robots" content="[^"]*">', "\n".join(head_extra), html, "meta robots")

    if not keep_preload:
        html = re.sub(r'<link rel="preload" as="image"[^>]*>\n?', "", html)
    html = re.sub(r"/warianty/assets/([A-Za-z0-9_.-]+)", asset_url, html)
    html = html.replace('src="/js/form.js"', f'src="/js/form.js?v={VERSION}"')
    html = one(
        r"</head>",
        f'<link rel="stylesheet" href="{CC_CDN}cookieconsent.css">\n<link rel="stylesheet" href="/css/extra.css?v={VERSION}">\n</head>',
        html, "</head>",
    )
    html = one(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + GTM_NOSCRIPT, html, "<body>")
    html = one(re.escape(FOOTER_POLICY), FOOTER_POLICY + FOOTER_COOKIES, html, "link do polityki w stopce")
    html = one(
        r"</body>",
        f'<script defer src="{CC_CDN}cookieconsent.umd.js"></script>\n<script defer src="/js/consent.js?v={VERSION}"></script>\n</body>',
        html, "</body>",
    )
    assert "/warianty/" not in html, f"{path}: został adres roboczy /warianty/"
    assert "{{" not in html, f"{path}: niezastąpiony placeholder"
    return html


def simple_shell(ai_html):
    """Nagłówek, stopka i style z podstrony o AI - rama dla polityki, dziękuję i 404."""
    head, rest = ai_html.split('<main id="tresc">', 1)
    tail = rest.split("</main>", 1)[1]
    tail = one(r'<div class="mbar" data-mbar>.*?</div>\s*', "", tail, "dolny pasek", flags=re.S)
    head = head.replace('<body class="has-mbar">', "<body>")
    shell = head + '<main id="tresc">\n{{content}}</main>' + tail
    shell = shell.replace('href="../', 'href="/').replace('href="#kontakt"', 'href="/#kontakt"')
    assert 'href="../' not in shell and 'href="#kontakt"' not in shell
    return shell


def write(path, html, out=None):
    if out:
        target = OUT / out
    elif path == "/":
        target = OUT / "index.html"
    else:
        target = OUT / path.strip("/") / "index.html"
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(html, encoding="utf-8", newline="\n")
    print("ok", target.relative_to(ROOT))


def copy_assets():
    for name in sorted(used_assets | {"logos.svg"}):  # logos.svg wczytuje też site.js
        src = ASSETS / name
        assert src.exists(), f"brak pliku {src}"
        if name == "site.js":
            js = src.read_text(encoding="utf-8")
            js = one(re.escape("var A = '/warianty/assets/';"), "var A = '/img/';", js, "site.js: ścieżka do logotypów")
            start = js.index("/* ---------- przełącznik wersji")
            end = js.rindex("})();")
            js = js[:start].rstrip() + "\n" + js[end:]
            assert "warianty" not in js, "site.js: został adres roboczy"
            (OUT / "js" / name).write_text(js, encoding="utf-8", newline="\n")
        elif name.endswith(".css"):
            shutil.copyfile(src, OUT / "css" / name)
        elif name.endswith(".js"):
            shutil.copyfile(src, OUT / "js" / name)
        else:
            shutil.copyfile(src, OUT / "img" / name)
        print("ok zasób", name)


def backup_sources():
    """Kopia wersji roboczej do src/zrodlo/ (docs/warianty/ nie trafia do gita)."""
    dst = SRC / "zrodlo"
    (dst / "ai").mkdir(parents=True, exist_ok=True)
    shutil.copyfile(PROTO / "index.html", dst / "index.html")
    shutil.copyfile(PROTO / "ai" / "index.html", dst / "ai" / "index.html")
    for name in ("kit.css", "site.js", "logos.svg"):
        shutil.copyfile(ASSETS / name, dst / name)
    print("ok kopia wersji roboczej w src/zrodlo/")


def build():
    robots_default = "index, follow" if INDEXING else "noindex, nofollow"
    home = (PROTO / "index.html").read_text(encoding="utf-8")
    ai = (PROTO / "ai" / "index.html").read_text(encoding="utf-8")
    sitemap_urls = []

    write("/", finalize(home, "/", robots_default, schema=True))
    write("/ai/", finalize(ai, "/ai/", robots_default, keep_preload=False))
    if INDEXING:
        sitemap_urls += [BASE_URL + "/", BASE_URL + "/ai/"]

    shell = simple_shell(ai)
    for page in json.loads((SRC / "pages.json").read_text(encoding="utf-8")):
        content = (SRC / "pages" / page["file"]).read_text(encoding="utf-8")
        robots = page.get("robots") or robots_default
        html = one(re.escape("{{content}}"), lambda m: content, shell, "content")
        html = finalize(html, page["path"], robots, title=page["title"], desc=page["desc"], keep_preload=False)
        write(page["path"], html, page.get("out"))
        if "noindex" not in robots:
            sitemap_urls.append(BASE_URL + page["path"])

    copy_assets()
    backup_sources()

    (OUT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{u}</loc></url>\n" for u in sitemap_urls)
        + "</urlset>\n",
        encoding="utf-8",
    )
    robots_txt = "User-agent: *\n" + ("Allow: /\n" if INDEXING else "Disallow: /\n")
    # Zdjęcia, których Michał nie chce jako miniatury w Google (dozwolone tylko foto-biuro.webp)
    robots_txt += "\nUser-agent: Googlebot-Image\n" + "".join(
        f"Disallow: /img/{n}\n" for n in (
            "wyciety-rece.webp", "michal-sztabkowski-portret.jpg",
            "michal-sztabkowski-sylwetka.webp", "michal-sztabkowski-wyciety.webp"))
    if INDEXING:
        robots_txt += f"\nSitemap: {BASE_URL}/sitemap.xml\n"
    (OUT / "robots.txt").write_text(robots_txt, encoding="utf-8")
    (OUT / "CNAME").write_text("sztab-ads.pl\n", encoding="utf-8")
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    print("ok sitemap.xml, robots.txt, CNAME, .nojekyll (INDEXING =", INDEXING, ")")


if __name__ == "__main__":
    build()
