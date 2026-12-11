/* Wspólny skrypt wariantów: menu, nagłówek, animacje wejścia, makiety (raport, wyszukiwarka, telefon, wykresy), formularz, przełącznik wersji. */
(function () {
    'use strict';
    var A = '/warianty/assets/';
    var root = document.documentElement;
    var isStatic = /[?&]static/.test(location.search);
    var calm = isStatic || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isStatic) root.classList.add('static');
    if (/[?&]embed/.test(location.search)) root.classList.add('embed');

    function ico(id, cls) { return '<svg class="k-ico' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="' + A + 'logos.svg#' + id + '"/></svg>'; }

    /* ---------- szablony ---------- */
    var WORDS = ['meble na wymiar kraków', 'hurtownia bhp', 'klimatyzacja z montażem', 'sprzątanie gdańsk', 'depilacja laserowa wrocław'];
    function serp() {
        return '<div class="k-serp" aria-hidden="true"><div class="k-q">' + ico('g') + '<span class="k-typed">' + WORDS[0] + '</span><i class="k-caret"></i><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.300-4.300"/></svg></div>' +
            '<div class="k-ad"><small>Sponsorowane</small><div class="k-site"><i>T</i><span>Twoja firma<br><em>www.twojafirma.pl</em></span></div><span class="k-title">Twoja oferta, dokładnie wtedy, gdy klient jej szuka</span><p>Reklama wyświetla się osobom, które wpisują hasła związane z tym, co sprzedajesz.</p><ul class="k-links"><li>Oferta</li><li>Cennik</li><li>Kontakt</li></ul></div>' +
            '<div class="k-org"><i></i><i></i><i></i><i></i></div><div class="k-org"><i></i><i></i><i></i><i></i></div></div>';
    }
    var T = {
        report: function () {
            var sp = ['M2 18L16 14 30 16 44 9 58 12 72 6 86 9 98 4', 'M2 16L16 17 30 11 44 13 58 8 72 10 86 5 98 7', 'M2 6L16 9 30 7 44 12 58 11 72 15 86 14 98 18'];
            var names = ['Koszt', 'Konwersje', 'Koszt konwersji'];
            var tiles = names.map(function (n, i) { return '<div><small>' + n + '</small><i class="k-val"></i><svg viewBox="0 0 100 24" preserveAspectRatio="none"><path class="k-spark" d="' + sp[i] + '"/></svg></div>'; }).join('');
            return '<figure class="k-laptop" role="img" aria-label="Przykładowy układ raportu miesięcznego: koszt, konwersje, koszt konwersji, wykres, dziennik zmian i komentarz"><div class="k-screen"><div class="k-rep" aria-hidden="true">' +
                '<header>' + ico('gads') + '<b>Raport miesięczny</b><span>listopad 2026</span></header>' +
                '<div class="k-tiles">' + tiles + '</div>' +
                '<div class="k-chart"><div class="k-leg"><span><i></i>koszt</span><span><i></i>konwersje</span></div><svg viewBox="0 0 300 84"><path class="k-grid" d="M0 20H300M0 44H300M0 68H300"/><path class="k-line k-draw" pathLength="1" style="stroke-width:3" d="M4 60C30 56 44 48 66 52S104 38 126 42 166 28 190 32 232 20 252 24 284 14 296 12"/><path class="k-line2 k-draw" pathLength="1" d="M4 76C30 74 46 70 66 71S104 60 126 64 168 52 190 54 232 44 252 47 284 38 296 36"/></svg></div>' +
                '<div class="k-cols"><div class="k-log"><b>Dziennik zmian</b><ul><li><time>04.11</time>Wykluczone hasła spoza oferty</li><li><time>12.11</time>Nowa grupa reklam dla bestsellerów</li><li><time>21.11</time>Test nagłówków, słabszy wariant wstrzymany</li></ul></div><div class="k-note"><b>Komentarz</b><p>Co się zmieniło, dlaczego i co robię w kolejnym miesiącu.</p></div></div>' +
                '</div></div><div class="k-base"></div></figure>';
        },
        search: function () { return '<div class="k-browser">' + serp() + '</div>'; },
        phone: function () { return '<div class="k-phone">' + serp() + '</div>'; },
        steps: function () {
            function chk(x, y, d) { return '<g class="k-pop" style="--pd:' + d + 's"><circle class="k-dot" cx="' + x + '" cy="' + y + '" r="10"/><path class="k-chk" d="M' + (x - 4.5) + ' ' + y + 'l3.200 3.200 6-6.400"/></g>'; }
            return '<figure class="k-chartfig"><svg viewBox="0 0 400 236" role="img" aria-label="Schemat: budżet rośnie krokami, każdy krok dopiero po potwierdzeniu wyniku poprzedniego">' +
                '<path class="k-grid" d="M44 60H388M44 110H388M44 160H388"/><path class="k-ax" d="M44 18V210H388"/>' +
                '<path class="k-area" d="M44 176H150V132H262V88H388V210H44z"/><path class="k-line k-draw" pathLength="1" d="M44 176H150V132H262V88H388"/>' +
                chk(128, 176, .7) + chk(240, 132, 1.2) + chk(366, 88, 1.7) +
                '<text class="k-lbl-b" x="52" y="158">budżet na start</text><text class="k-lbl-b" x="160" y="114">krok 1</text><text class="k-lbl-b" x="272" y="70">krok 2</text>' +
                '<text class="k-lbl" x="388" y="230" text-anchor="end">czas</text><text class="k-lbl" x="36" y="22" text-anchor="end" transform="rotate(-90 36 22)">budżet</text></svg></figure>';
        },
        lag: function () {
            return '<figure class="k-chartfig"><svg viewBox="0 0 400 226" role="img" aria-label="Schemat: liczba konwersji z ostatnich dni rośnie jeszcze przez kilka dni, bo konwersje są doliczane z opóźnieniem">' +
                '<path class="k-grid" d="M40 60H390M40 110H390M40 160H390"/><rect class="k-zone k-fade" style="--pd:.9s" x="272" y="18" width="118" height="182" rx="6"/><path class="k-ax" d="M40 18V200H390"/>' +
                '<path class="k-line k-draw" pathLength="1" d="M40 120C60 100 75 128 95 112S130 86 150 100 185 118 205 96 240 84 255 98 270 100 280 92"/>' +
                '<path class="k-line-d k-fade" style="--pd:1.7s" d="M280 92C302 104 326 130 348 148S378 172 388 178"/><path class="k-line-m k-fade" style="--pd:2.2s" d="M280 92C302 88 330 100 352 92S380 96 388 90"/>' +
                '<text class="k-lbl-b" x="331" y="38" text-anchor="middle">konwersje</text><text class="k-lbl-b" x="331" y="54" text-anchor="middle">jeszcze spływają</text>' +
                '<text class="k-lbl" x="40" y="220">30 dni temu</text><text class="k-lbl" x="390" y="220" text-anchor="end">dziś</text></svg></figure>';
        },
        form: function () {
            return '<form class="k-form" id="contact-form" action="https://api.web3forms.com/submit" method="POST" novalidate>' +
                '<input type="hidden" name="access_key" value="d71432bc-0e65-4898-bb3c-d6d424afa696"><input type="hidden" name="subject" value="Nowa wiadomość ze strony sztab-ads.pl"><input type="hidden" name="from_name" value="Formularz sztab-ads.pl">' +
                '<input type="checkbox" name="botcheck" class="form-honeypot" tabindex="-1" autocomplete="off" aria-hidden="true">' +
                '<div class="k-two"><div><label for="cf-name">Imię i nazwisko</label><input type="text" id="cf-name" name="name" required autocomplete="name"></div>' +
                '<div><label for="cf-email">Adres e-mail</label><input type="email" id="cf-email" name="email" required autocomplete="email"></div></div>' +
                '<div><label for="cf-website">Strona www firmy</label><input type="text" id="cf-website" name="website" autocomplete="url" placeholder="np. twojafirma.pl"></div>' +
                '<div><label for="cf-message">Wiadomość</label><textarea id="cf-message" name="message" required placeholder="Czym zajmuje się Twoja firma i czego oczekujesz od kampanii?"></textarea></div>' +
                '<div class="k-check"><input type="checkbox" id="cf-consent" name="consent" value="tak" required><label for="cf-consent">Zgadzam się na przetwarzanie moich danych w celu odpowiedzi na wiadomość. Szczegóły w <a href="/polityka-prywatnosci/">polityce prywatności</a>.</label></div>' +
                '<button type="submit" class="btn btn-1">Wyślij wiadomość</button><p class="form-status" role="status" aria-live="polite"></p></form>';
        }
    };
    document.querySelectorAll('[data-mock]').forEach(function (el) { var f = T[el.getAttribute('data-mock')]; if (f) el.innerHTML = f(); });

    /* ---------- logotypy narzędzi ---------- */
    var TOOLS = [['gads', 'Google Ads'], ['ga4', 'Google Analytics 4'], ['gtm', 'Google Tag Manager'], ['gmc', 'Merchant Center'], ['looker', 'Looker Studio'], ['msads', 'Microsoft Advertising'], ['openai', 'Reklamy w ChatGPT']];
    document.querySelectorAll('[data-logos]').forEach(function (ul) {
        var html = TOOLS.map(function (t) { return '<li>' + ico(t[0]) + t[1] + '</li>'; }).join('');
        var loop = ul.parentNode.classList.contains('k-marq') && !calm;
        ul.innerHTML = html + (loop ? html.replace(/<li>/g, '<li aria-hidden="true">') : '');
        if (!loop) ul.parentNode.classList.remove('k-marq');
        /* Na telefonie pasek nie startuje od Google Ads przy lewej krawędzi (znikało po sekundzie), tylko tak,
           żeby Google Ads było od razu widoczne przy prawej krawędzi i przejechało całą szerokość ekranu. */
        if (loop && matchMedia('(max-width: 900px)').matches) {
            var first = ul.firstElementChild, half = ul.offsetWidth / 2, box = ul.parentNode.clientWidth;
            var dur = parseFloat(getComputedStyle(ul).animationDuration) || 46;
            var x = box * .93 - (first.offsetWidth - parseFloat(getComputedStyle(first).paddingRight)) - 8; /* 7% z prawej to wygaszenie krawędzi */
            if (half > 0 && x > 0 && x < half) ul.style.animationDelay = (-(half - x) / half * dur).toFixed(2) + 's';
        }
    });

    /* ---------- pisanie hasła w wyszukiwarce ---------- */
    document.querySelectorAll('.k-typed').forEach(function (el) {
        if (calm) return;
        var w = 0, c = WORDS[0].length, del = true;
        (function tick() {
            var word = WORDS[w], wait;
            if (del) { c--; wait = 26; if (c <= 0) { del = false; w = (w + 1) % WORDS.length; wait = 380; } }
            else { c++; wait = 62; if (c >= WORDS[w].length) { del = true; wait = 2100; } }
            el.textContent = WORDS[w].slice(0, Math.max(c, 0));
            setTimeout(tick, wait);
        })();
    });

    /* ---------- menu i nagłówek ---------- */
    var b = document.querySelector('[data-burger]'), n = document.querySelector('[data-nav]'), h = document.querySelector('[data-header]');
    if (b && n) {
        var set = function (o) { b.setAttribute('aria-expanded', String(o)); n.classList.toggle('open', o); document.body.style.overflow = o ? 'hidden' : ''; };
        b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true'); });
        n.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    }
    if (h) { var st = function () { h.classList.toggle('stuck', scrollY > 8); }; st(); addEventListener('scroll', st, { passive: true }); }

    /* ---------- animacje wejścia ---------- */
    var rv = document.querySelectorAll('.rv');
    if (calm || !('IntersectionObserver' in window)) { rv.forEach(function (e) { e.classList.add('in'); }); }
    else {
        var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
        rv.forEach(function (e) { io.observe(e); });
    }

    /* ---------- telefon: kropki pod przesuwanymi kartami ---------- */
    document.querySelectorAll('[data-snap]').forEach(function (el) {
        var kids = el.children, dots = document.createElement('div'), raf = 0;
        dots.className = 'k-dots'; dots.setAttribute('aria-hidden', 'true');
        dots.innerHTML = new Array(kids.length + 1).join('<i></i>');
        el.insertAdjacentElement('afterend', dots);
        function upd() {
            raf = 0;
            var max = el.scrollWidth - el.clientWidth, i = max > 0 ? Math.round(el.scrollLeft / max * (kids.length - 1)) : 0;
            for (var k = 0; k < dots.children.length; k++) dots.children[k].classList.toggle('on', k === i);
        }
        el.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
        upd();
    });

    /* ---------- telefon: dolny pasek tylko wtedy, gdy przycisk z pierwszego ekranu i formularz są poza widokiem ---------- */
    var mbar = document.querySelector('[data-mbar]');
    if (mbar && 'IntersectionObserver' in window) {
        var seen = {}, watch = [document.querySelector('[data-hero-cta]'), document.querySelector('#kontakt')].filter(Boolean);
        var mio = new IntersectionObserver(function (es) {
            es.forEach(function (e) { seen[watch.indexOf(e.target)] = e.isIntersecting; });
            mbar.classList.toggle('show', !seen[0] && !seen[1]);
        });
        watch.forEach(function (e) { mio.observe(e); });
    } else if (mbar) mbar.classList.add('show');

    /* w trybie do zrzutów ekranu obrazy ładują się od razu */
    if (isStatic) document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });

    /* ---------- przełącznik wersji (podgląd roboczy) ---------- */
    var V = [['n1', 'N1'], ['n2', 'N2'], ['n3', 'N3'], ['e3a', 'E3a'], ['e3b', 'E3b'], ['s2', 'S2'], ['s3', 'S3'], ['s3m', 'Robocza'], ['s3n', 'S3 nieb.'], ['s3nm', 'S3 nieb. miesz.'], ['s3z', 'S3 ziel.'], ['s3nj', 'S3 j. nieb.'], ['s3zj', 'S3 j. ziel.']];
    var sw = document.createElement('nav');
    sw.className = 'k-switch'; sw.setAttribute('aria-label', 'Przełącz wersję');
    sw.innerHTML = V.map(function (v) { var cur = location.pathname.indexOf('/warianty/' + v[0] + '/') === 0; return '<a href="/warianty/' + v[0] + '/"' + (cur ? ' aria-current="page"' : '') + '>' + v[1] + '</a>'; }).join('');
    document.body.appendChild(sw);
})();
