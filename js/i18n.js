/* Language picker and string swapping.

   Two things live in here: the panel that lets someone pick a language, and
   the bit that actually swaps the words once they have.

   The interface is translated - nav, buttons, field labels, validation
   messages, the signed-in screens. The long marketing copy and the two legal
   pages are not; those stay English until someone who writes contracts has
   looked at them. Anything without a data-i18n attribute is in that category
   on purpose.

   Dictionaries are .js files that register themselves on window.GV_I18N, not
   .json fetched with fetch(). A classic <script> tag loads from file:// and
   fetch() does not, and this project gets opened straight off disk at least
   as often as it gets served. */

(function () {
  'use strict';

  var STORE = 'gv-lang';
  var DEFAULT = 'en';

  /* ---- flags ----

     Drawn here rather than shipped as files. 33 flags is 33 requests, and an
     external <use href="sprite.svg#id"> doesn't resolve from file:// in any
     browser I tried, which rules out the one-sprite trick.

     They are 20x15 and sit at about 22px on screen, so they are built to be
     recognised rather than to be correct. Coats of arms are a coloured shape
     in the right place. Nobody is checking the heraldry at this size. */

  var W = 20, H = 15;

  function r(x, y, w, h, c) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>';
  }

  function circle(cx, cy, rad, c) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad + '" fill="' + c + '"/>';
  }

  /* equal bands, top to bottom */
  function rows(cols) {
    var h = H / cols.length, out = '';
    for (var i = 0; i < cols.length; i++) out += r(0, i * h, W, h + 0.02, cols[i]);
    return out;
  }

  /* equal bands, left to right */
  function cols(cs) {
    var w = W / cs.length, out = '';
    for (var i = 0; i < cs.length; i++) out += r(i * w, 0, w + 0.02, H, cs[i]);
    return out;
  }

  /* the Nordic cross: offset left, optional inner stripe for Norway */
  function nordic(ground, arm, inner) {
    var s = r(0, 0, W, H, ground) +
            r(5.6, 0, 3.2, H, arm) + r(0, 5.9, W, 3.2, arm);
    if (inner) s += r(6.5, 0, 1.4, H, inner) + r(0, 6.8, W, 1.4, inner);
    return s;
  }

  /* five-pointed star, point up */
  function star(cx, cy, rad, c, rot) {
    var pts = [], i, a;
    for (i = 0; i < 10; i++) {
      a = (Math.PI / 5) * i - Math.PI / 2 + (rot || 0);
      var d = i % 2 ? rad * 0.382 : rad;
      pts.push((cx + Math.cos(a) * d).toFixed(2) + ',' + (cy + Math.sin(a) * d).toFixed(2));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + c + '"/>';
  }

  var FLAG = {
    bg: function () { return rows(['#fff', '#00966E', '#D62612']); },
    cz: function () {
      return r(0, 0, W, H / 2 + 0.02, '#fff') + r(0, H / 2, W, H / 2, '#D7141A') +
             '<polygon points="0,0 9,7.5 0,15" fill="#11457E"/>';
    },
    de: function () { return rows(['#000', '#DD0000', '#FFCE00']); },
    dk: function () { return nordic('#C8102E', '#fff'); },
    gb: function () {
      return r(0, 0, W, H, '#012169') +
        '<path d="M0 0 20 15M20 0 0 15" stroke="#fff" stroke-width="3"/>' +
        '<path d="M0 0 20 15M20 0 0 15" stroke="#C8102E" stroke-width="1.6"/>' +
        r(8, 0, 4, H, '#fff') + r(0, 5.5, W, 4, '#fff') +
        r(8.8, 0, 2.4, H, '#C8102E') + r(0, 6.3, W, 2.4, '#C8102E');
    },
    ee: function () { return rows(['#0072CE', '#000', '#fff']); },
    es: function () {
      return r(0, 0, W, H, '#AA151B') + r(0, 3.75, W, 7.5, '#F1BF00') +
             r(4, 5.6, 2.4, 3.8, '#AA151B');
    },
    fi: function () { return nordic('#fff', '#003580'); },
    fr: function () { return cols(['#002395', '#fff', '#ED2939']); },
    gr: function () {
      var out = '', h = H / 9;
      for (var i = 0; i < 9; i++) out += r(0, i * h, W, h + 0.02, i % 2 ? '#fff' : '#0D5EAF');
      return out + r(0, 0, h * 5, h * 5, '#0D5EAF') +
             r(h * 2, 0, h, h * 5, '#fff') + r(0, h * 2, h * 5, h, '#fff');
    },
    hr: function () {
      return rows(['#FF0000', '#fff', '#171796']) +
             '<path d="M7.6 4.4h4.8v3.4l-2.4 2.6-2.4-2.6z" fill="#fff" stroke="#FF0000" stroke-width=".7"/>';
    },
    hu: function () { return rows(['#CE2939', '#fff', '#477050']); },
    id: function () { return rows(['#CE1126', '#fff']); },
    it: function () { return cols(['#008C45', '#F4F5F0', '#CD212A']); },
    jp: function () { return r(0, 0, W, H, '#fff') + circle(10, 7.5, 4.1, '#BC002D'); },
    kr: function () {
      return r(0, 0, W, H, '#fff') +
        '<path d="M10 3.6a3.9 3.9 0 0 1 0 7.8 1.95 1.95 0 0 1 0-3.9 1.95 1.95 0 0 0 0-3.9z" fill="#CD2E3A"/>' +
        '<path d="M10 11.4a3.9 3.9 0 0 1 0-7.8 1.95 1.95 0 0 0 0 3.9 1.95 1.95 0 0 1 0 3.9z" fill="#0047A0"/>' +
        r(2.2, 2.6, 2.6, 0.55, '#000') + r(2.2, 11.9, 2.6, 0.55, '#000') +
        r(15.2, 2.6, 2.6, 0.55, '#000') + r(15.2, 11.9, 2.6, 0.55, '#000');
    },
    lt: function () { return rows(['#FDB913', '#006A44', '#C1272D']); },
    lv: function () {
      return r(0, 0, W, H, '#9E3039') + r(0, 6.2, W, 2.6, '#fff');
    },
    my: function () {
      var out = '', h = H / 14, i;
      for (i = 0; i < 14; i++) out += r(0, i * h, W, h + 0.02, i % 2 ? '#fff' : '#CC0001');
      out += r(0, 0, 11, h * 8, '#010066');
      out += circle(4.4, 4.2, 2.5, '#FFCC00') + circle(5.5, 4.2, 2.1, '#010066');
      return out + star(8.4, 4.3, 1.7, '#FFCC00');
    },
    nl: function () { return rows(['#AE1C28', '#fff', '#21468B']); },
    no: function () { return nordic('#BA0C2F', '#fff', '#00205B'); },
    pl: function () { return rows(['#fff', '#DC143C']); },
    pt: function () {
      return r(0, 0, 8, H, '#046A38') + r(8, 0, 12, H, '#DA291C') +
             circle(8, 7.5, 3.1, '#FFE900') + circle(8, 7.5, 2.2, '#fff') +
             circle(8, 7.5, 1.3, '#DA291C');
    },
    ro: function () { return cols(['#002B7F', '#FCD116', '#CE1126']); },
    rs: function () {
      return rows(['#C6363C', '#0C4076', '#fff']) +
             '<path d="M4.4 3.6h3.8v3.4L6.3 9 4.4 7z" fill="#C6363C" stroke="#FFD700" stroke-width=".6"/>';
    },
    se: function () { return nordic('#005293', '#FECB00'); },
    sk: function () {
      return rows(['#fff', '#0B4EA2', '#EE1C25']) +
             '<path d="M4.4 3.8h4v3.6L6.4 9.6 4.4 7.4z" fill="#EE1C25" stroke="#fff" stroke-width=".7"/>';
    },
    si: function () {
      return rows(['#fff', '#0000A0', '#D50000']) +
             '<path d="M4.2 3.4h4.2v3.5L6.3 9 4.2 6.9z" fill="#0000A0" stroke="#fff" stroke-width=".7"/>';
    },
    th: function () {
      return r(0, 0, W, H, '#A51931') + r(0, 2.5, W, 10, '#F4F5F8') +
             r(0, 5, W, 5, '#2D2A4A');
    },
    tr: function () {
      return r(0, 0, W, H, '#E30A17') +
             circle(7.6, 7.5, 3.5, '#fff') + circle(8.9, 7.5, 2.8, '#E30A17') +
             star(13.2, 7.5, 2, '#fff');
    },
    ua: function () { return rows(['#0057B7', '#FFDD00']); },
    vn: function () { return r(0, 0, W, H, '#DA251D') + star(10, 7.5, 4.2, '#FFFF00'); },
    cn: function () {
      var out = r(0, 0, W, H, '#DE2910') + star(4.2, 4, 2.6, '#FFDE00');
      var pos = [[8.4, 1.8], [9.9, 3.4], [9.9, 5.6], [8.4, 7.1]];
      for (var i = 0; i < pos.length; i++) out += star(pos[i][0], pos[i][1], 1.05, '#FFDE00');
      return out;
    }
  };

  function flagSvg(key) {
    var body = FLAG[key] ? FLAG[key]() : r(0, 0, W, H, '#DDD');
    return '<svg class="lang-flag" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' +
           body + '</svg>';
  }

  /* ---- the languages ----
     Native names, the way each is written by the people who speak it. Ordered
     the way the panel reads them out: down the first column, then the next. */

  var LANGS = [
    ['bg', 'Български',  'bg'], ['cs', 'Čeština',    'cz'], ['de', 'Deutsch',     'de'],
    ['da', 'Dansk',      'dk'], ['en', 'English',    'gb'], ['et', 'Eesti',       'ee'],
    ['es', 'Español',    'es'], ['fi', 'Suomi',      'fi'], ['fr', 'Français',    'fr'],
    ['el', 'Ελληνικά',   'gr'], ['hr', 'Hrvatski',   'hr'], ['hu', 'Magyar',      'hu'],
    ['id', 'Indonesian', 'id'], ['it', 'Italiano',   'it'], ['ja', '日本語',        'jp'],
    ['ko', '한국어',       'kr'], ['lt', 'Lietuvių',   'lt'], ['lv', 'Latviešu',    'lv'],
    ['ms', 'Malay',      'my'], ['nl', 'Nederlands', 'nl'], ['no', 'Norsk',       'no'],
    ['pl', 'Polski',     'pl'], ['pt', 'Portuguese', 'pt'], ['ro', 'Română',      'ro'],
    ['sr', 'Srpski',     'rs'], ['sv', 'Svenska',    'se'], ['sk', 'Slovenčina',  'sk'],
    ['sl', 'Slovenščina','si'], ['th', 'ภาษาไทย',      'th'], ['tr', 'Türkçe',      'tr'],
    ['uk', 'Українська', 'ua'], ['vi', 'Tiếng Việt', 'vn'], ['zh', '汉语',          'cn']
  ];

  var byCode = {};
  LANGS.forEach(function (l) { byCode[l[0]] = { name: l[1], flag: l[2] }; });

  /* ---- swapping the words ----

     The English in the markup is the source. It gets read into a snapshot on
     load and that snapshot is what "English" restores, so English can never
     drift from what a dictionary says it should be. */

  var baseline = null;

  function targets() {
    return [].slice.call(document.querySelectorAll(
      '[data-i18n],[data-i18n-ph],[data-i18n-html],[data-i18n-tail]'));
  }

  /* Replaces an element's own text and leaves its child elements alone.
     Several buttons here are "label + arrow span" and setting textContent on
     those eats the arrow. Whitespace either side is kept because the gap
     between a label and the arrow after it is that text node's trailing
     space, not a margin. */
  function setText(el, value) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue.trim()) {
        var m = n.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);
        n.nodeValue = m[1] + value + m[2];
        return;
      }
    }
    el.textContent = value;
  }

  /* The other end of the same problem: a few paragraphs read
     "text <strong>something</strong> more text", and the words after the
     bold are a second text node. Keying the element only reaches the first.

     Done this way rather than by replacing innerHTML because one of them
     holds a <strong data-reward-name> that app.js grabbed a reference to at
     startup - rebuilding the paragraph would leave it writing into an
     element no longer in the page. */
  function tailNode(el) {
    for (var i = el.childNodes.length - 1; i >= 0; i--) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue.trim()) return n;
    }
    return null;
  }

  function setTail(el, value) {
    var n = tailNode(el);
    if (!n) return;
    var m = n.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);
    n.nodeValue = m[1] + value + m[2];
  }

  /* The hero heading is cut into one span per letter by animations.js as soon as the page
     is up, and after that the <h1> has no text node of its own - every word sits in a
     span. Both writers above would fall through to textContent, which takes the line
     break and the coloured run with it: the heading came out as nothing but the
     translation of the word "and".

     So a heading in pieces is put back to the markup the splitter stashed before being
     written to, and cut up again once the new words are in. */
  function unsplit() {
    var split = document.querySelectorAll('[data-split-src]');
    for (var i = 0; i < split.length; i++) {
      var el = split[i];
      if (el.querySelector('.word')) el.innerHTML = el.getAttribute('data-split-src');
    }
  }

  function resplit(replay) {
    if (window.GvAnim && window.GvAnim.splitHeadings) window.GvAnim.splitHeadings(replay);
  }

  /* Reading has to go the other way about. Taking the heading apart to read it would cut
     off the entrance it is in the middle of at that moment, so the English it started
     with is read off a detached copy instead and the page is left alone. The coloured run
     inside it is read from the copy's own, found by key. */
  function sourceOf(el) {
    var root = el.closest && el.closest('[data-split-src]');
    if (!root || !root.querySelector('.word')) return el;
    var copy = root.cloneNode(false);
    copy.innerHTML = root.getAttribute('data-split-src') || '';
    if (el === root) return copy;
    var k = el.getAttribute('data-i18n');
    return (k && copy.querySelector('[data-i18n="' + k + '"]')) || el;
  }

  function readText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue.trim()) return n.nodeValue.trim();
    }
    return el.textContent.trim();
  }

  function snapshot() {
    baseline = { text: {}, ph: {}, html: {}, tail: {}, title: document.title };
    targets().forEach(function (el) {
      var src = sourceOf(el);
      var k = el.getAttribute('data-i18n');
      if (k && baseline.text[k] === undefined) baseline.text[k] = readText(src);
      var p = el.getAttribute('data-i18n-ph');
      if (p && baseline.ph[p] === undefined) baseline.ph[p] = el.getAttribute('placeholder') || '';
      var h = el.getAttribute('data-i18n-html');
      if (h && baseline.html[h] === undefined) baseline.html[h] = src.innerHTML.trim();
      var tk = el.getAttribute('data-i18n-tail');
      if (tk && baseline.tail[tk] === undefined) {
        var tn = tailNode(src);
        baseline.tail[tk] = tn ? tn.nodeValue.trim() : '';
      }
    });
  }

  /* The letters of the hero heading land one by one as the page comes up, and that is the
     only time they should. Someone changing language later is looking at the picker, not
     at the headline, and striking it again there reads as a glitch. Set only for the pass
     that runs while the page is still arriving. */
  var replayNext = false;

  function apply(dict) {
    unsplit();
    targets().forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (k) {
        var v = dict && dict[k];
        setText(el, v != null ? v : baseline.text[k]);
      }
      var p = el.getAttribute('data-i18n-ph');
      if (p) {
        var pv = dict && dict[p];
        el.setAttribute('placeholder', pv != null ? pv : baseline.ph[p]);
      }
      /* innerHTML, and only for the handful of labels that carry a <br>.
         The strings are ours and ship as files - nothing user-entered ever
         reaches this. */
      var h = el.getAttribute('data-i18n-html');
      if (h) {
        var hv = dict && dict[h];
        el.innerHTML = hv != null ? hv : baseline.html[h];
      }
      var tk = el.getAttribute('data-i18n-tail');
      if (tk) {
        var tv = dict && dict[tk];
        setTail(el, tv != null ? tv : baseline.tail[tk]);
      }
    });
    var t = document.querySelector('title[data-i18n]');
    if (t) document.title = t.textContent;
    resplit(replayNext);
    replayNext = false;
  }

  var loading = {};

  function fetchDict(code, done) {
    if (code === DEFAULT) return done(null);
    if (window.GV_I18N && window.GV_I18N[code]) return done(window.GV_I18N[code]);
    if (loading[code]) return loading[code].push(done);
    loading[code] = [done];

    var s = document.createElement('script');
    s.src = 'i18n/' + code + '.js';
    s.onload = s.onerror = function () {
      var d = (window.GV_I18N || {})[code] || null;
      loading[code].forEach(function (fn) { fn(d); });
      delete loading[code];
    };
    document.head.appendChild(s);
  }

  var active = DEFAULT;

  function setLang(code, remember) {
    if (!byCode[code]) code = DEFAULT;
    fetchDict(code, function (dict) {
      active = code;
      apply(dict);
      document.documentElement.setAttribute('lang', code);
      if (remember) {
        try { localStorage.setItem(STORE, code); } catch (e) {}
      }
      markPanel();
      updateTrigger();
      document.dispatchEvent(new CustomEvent('gv:lang', { detail: { lang: code } }));
    });
  }

  /* ---- the panel ---- */

  var panel = null, trigger = null, lastFocus = null;

  function buildPanel() {
    panel = document.createElement('div');
    panel.className = 'lang-panel';
    panel.id = 'langPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', 'Choose a language');
    panel.hidden = true;

    var grid = document.createElement('div');
    grid.className = 'lang-grid';

    LANGS.forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lang-item';
      b.setAttribute('data-lang', l[0]);
      b.setAttribute('lang', l[0]);
      b.innerHTML = flagSvg(l[2]) + '<span class="lang-name"></span>';
      b.querySelector('.lang-name').textContent = l[1];
      b.addEventListener('click', function () {
        setLang(l[0], true);
        closePanel(true);
      });
      grid.appendChild(b);
    });

    panel.appendChild(grid);
    document.body.appendChild(panel);
  }

  function markPanel() {
    if (!panel) return;
    [].forEach.call(panel.querySelectorAll('.lang-item'), function (b) {
      var on = b.getAttribute('data-lang') === active;
      b.classList.toggle('is-current', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });
  }

  function updateTrigger() {
    if (!trigger) return;
    var l = byCode[active];
    trigger.querySelector('.lang-current').textContent = l.name;
    trigger.querySelector('.lang-trigger-flag').innerHTML = flagSvg(l.flag);
    trigger.setAttribute('aria-label', 'Language: ' + l.name + '. Choose another');
  }

  function place() {
    if (!panel || !trigger || panel.hidden) return;
    var t = trigger.getBoundingClientRect();
    var w = panel.offsetWidth;
    /* anchored under the button, pulled back inside the viewport if that
       would hang it off the right edge - which it does on a laptop. */
    var left = Math.min(t.right - w, window.innerWidth - w - 12);
    panel.style.left = Math.max(12, left) + 'px';
    panel.style.top = (t.bottom + 10) + 'px';
  }

  function openPanel() {
    if (!panel) return;
    lastFocus = document.activeElement;
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    place();
    var cur = panel.querySelector('.lang-item.is-current') || panel.querySelector('.lang-item');
    if (cur) cur.focus();
  }

  function closePanel(restore) {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function toggle() {
    if (panel.hidden) openPanel(); else closePanel(true);
  }

  function wireTrigger() {
    trigger = document.querySelector('[data-lang-trigger]');
    if (!trigger) return;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'langPanel');
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      toggle();
    });

    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      if (panel.contains(e.target) || trigger.contains(e.target)) return;
      closePanel(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) closePanel(true);
    });

    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive: true });
  }

  /* ---- what language to start in ----
     An explicit ?lang= wins, then whatever they picked last time, then the
     browser's own preference if we happen to speak it, then English. */

  function initial() {
    var q = (location.search.match(/[?&]lang=([a-zA-Z-]+)/) || [])[1];
    if (q && byCode[q.toLowerCase()]) return q.toLowerCase();
    try {
      var saved = localStorage.getItem(STORE);
      if (saved && byCode[saved]) return saved;
    } catch (e) {}
    var nav = (navigator.language || '').slice(0, 2).toLowerCase();
    return byCode[nav] ? nav : DEFAULT;
  }

  function start() {
    snapshot();
    buildPanel();
    wireTrigger();
    var code = initial();
    active = code;
    markPanel();
    updateTrigger();
    if (code !== DEFAULT) {
      replayNext = true;      // still part of the page coming up, letters and all
      setLang(code, false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  window.GvLang = { set: setLang, list: LANGS, current: function () { return active; } };
})();
