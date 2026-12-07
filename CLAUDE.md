# SztabAds - sztab-ads.pl (strona statyczna)

Strona własna Michała Sztabkowskiego (freelancer Google Ads). Od 10.2026 czysty HTML/CSS/JS
na GitHub Pages - bez WordPressa, bez PHP, bez bazy. Stary motyw WP leży w `wordpress/sztab-ads/` (archiwum).

Od 07.12.2026 opublikowana jest nowa wersja (robocza "S3 mieszana"): one page + podstrona `/ai/`.
Stare podstrony (usługi, o mnie, proces, realizacje, cennik, kontakt) usunięte na polecenie Michała;
są w historii gita i w `wersje/` (poza repo).

## Zasady

- NIGDY nie używaj en-dash (`–`) ani em-dash (`—`) - zawsze zwykły łącznik (`-`).
- Indeksowanie WŁĄCZONE od 07.12.2026 na polecenie Michała (`INDEXING = True` w `build.py`).
  Strony "dziękuję" i 404 mają noindex.
- Nie publikuj liczb-wyników (ROAS, CPA, % wzrostu) niepotwierdzonych przez użytkownika.
- Pisz po polsku z polskimi znakami.
- W `build.py` nie wpisuj adresu e-mail (wtyczka prywatności blokuje wtedy uruchomienie skryptu).

## Struktura

- `docs/warianty/s3m/index.html` - strona główna, WERSJA ROBOCZA edytowana ręcznie (źródło prawdy)
- `docs/warianty/s3m/ai/index.html` - podstrona o AI, wersja robocza
- `docs/warianty/assets/` - wspólne `kit.css`, `site.js`, `logos.svg`, zdjęcia
- `docs/warianty/` jest w `.gitignore` - nie trafia na GitHub ani na stronę (repo jest publiczne).
  Podgląd lokalny: `http://localhost:8000/warianty/s3m/` (serwer z folderu `docs/`).
- `build.py` - składa z wersji roboczej stronę do publikacji:
  - `docs/index.html`, `docs/ai/index.html` - z wersji roboczej (ścieżki bez `/warianty/`, GTM, Consent Mode,
    baner cookies, znaczniki dla wyszukiwarek; bez przełącznika wersji i bez zakomentowanych fragmentów)
  - `docs/polityka-prywatnosci/`, `docs/dziekuje/`, `docs/404.html` - treść z `src/pages/*.html` + `src/pages.json`,
    rama (nagłówek, stopka, style) z podstrony o AI
  - `docs/css/kit.css`, `docs/js/site.js`, `docs/img/*` - kopie z `docs/warianty/assets/`
  - `src/zrodlo/` - kopia wersji roboczej, żeby miała historię w gicie. Nie edytować.
- `docs/css/extra.css` - style prostych podstron i kolory banera cookies (edytowany bezpośrednio)
- `docs/js/consent.js`, `docs/js/form.js` - baner cookies i formularz (edytowane bezpośrednio)
- `docs/` - gotowa strona publikowana przez GitHub Pages (folder `/docs`, gałąź `main`)
- `foto/`, `wersje/`, `materialy/` - poza repo (`.gitignore`)

Schowane w wersji roboczej (zakomentowane, mają wrócić): certyfikaty i opinie, sekcja o raporcie,
przyciski "Dowiedz się więcej" przy rodzajach kampanii (czekają na podstrony), pozycja "Kalendarz" w kontakcie.
Linki między stroną główną a `/ai/` są względne (`ai/`, `../`) - działają w podglądzie i po publikacji.

## Workflow publikacji

1. Edytuj wersję roboczą (`docs/warianty/s3m/`) albo proste podstrony (`src/pages/`).
2. `python build.py`
3. `git add -A && git commit -m "..." && git push`
4. GitHub Pages publikuje w ~1 min.

## Integracje

- GTM: `GTM-KR2CGSWQ` (konto GTM "sztab-ads.pl" 6234524566, kontener 187128858). W nim GA4 `G-P0WF5085PB` + tag łączący konwersje.
- Consent Mode v2: default denied i GTM dokłada `build.py`, baner orestbida/CookieConsent 3.1.0 w `docs/js/consent.js`,
  po decyzji push `cookie_consent_update`. Link "Ustawienia cookies" w stopce dokłada `build.py`.
- Formularz kontaktowy: Web3Forms (formularz generuje `site.js`, wysyłkę obsługuje `docs/js/form.js`),
  po sukcesie redirect na `/dziekuje/` i push `form_submit_success` do dataLayer.
- Domena: domeny.tv (rejestracja 20.10.2026). DNS: 4 x A na IP GitHub Pages + CNAME www -> sztabkowskimichal-code.github.io.
- GitHub: `sztabkowskimichal-code/sztab-ads`.
