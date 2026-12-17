(function () {
  'use strict';

  // In-place text editing. "Edit text" makes every text block on the page
  // editable. Changes save in this browser (localStorage); "Save to site"
  // commits them to the HTML files in the GitHub repo so everyone sees them.
  (function () {
    if (!document.body) return;

    var body = document.body;
    var SKIP = 'script, style, noscript, template, svg, canvas, .edit-bar';
    var PREFIX = 'dajin-edit:v1:';
    var KEY = PREFIX + location.pathname;
    var REPO = 'dajinbuuuu-alt/Portfolio';
    var API = 'https://api.github.com/repos/' + REPO + '/contents/';
    var editables = [];
    var baseline = {};

    // Site root path, e.g. "/Portfolio/" on GitHub Pages or "/" locally.
    var SITE_ROOT = (function () {
      var script = document.querySelector('script[src$="script.js"]');
      if (!script) return '/';
      try {
        return new URL(script.getAttribute('src'), location.href).pathname.replace(/script\.js$/, '');
      } catch (err) {
        return '/';
      }
    })();

    // Path from the root element to el; stable while the page structure is.
    var keyIn = function (el, root) {
      var parts = [];
      var cur = el;
      while (cur && cur !== root) {
        var i = 1;
        var sib = cur;
        while ((sib = sib.previousElementSibling)) i++;
        parts.unshift(cur.tagName.toLowerCase() + ':' + i);
        cur = cur.parentElement;
      }
      return parts.join('/');
    };
    var keyFor = function (el) { return keyIn(el, body); };

    // Pick the outer-most element for each run of visible text, so editable
    // regions never sit inside one another.
    var collectIn = function (root) {
      var found = [];
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: function (node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          var parent = node.parentElement;
          if (!parent || parent.closest(SKIP)) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      var node;
      while ((node = walker.nextNode())) {
        var parent = node.parentElement;
        if (found.indexOf(parent) === -1) found.push(parent);
      }
      return found.filter(function (el) {
        return !found.some(function (other) { return other !== el && other.contains(el); });
      });
    };

    var collect = function () {
      editables = collectIn(body);
      baseline = {};
      editables.forEach(function (el) { baseline[keyFor(el)] = el.innerHTML; });
    };

    // Keep the live clock and year out of saved edits: they change on their own.
    var normHtml = function (html, originalHtml) {
      var box = document.createElement('div');
      box.innerHTML = html;
      var orig = document.createElement('div');
      orig.innerHTML = originalHtml || '';
      ['#localTime', '#year'].forEach(function (sel) {
        var live = box.querySelector(sel);
        var o = orig.querySelector(sel);
        if (live && o) live.textContent = o.textContent;
      });
      return box.innerHTML;
    };

    var readStore = function () {
      try {
        var raw = window.localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (err) {
        return null;
      }
    };

    var saved = readStore();
    collect();
    if (saved && typeof saved === 'object') {
      editables.forEach(function (el) {
        var key = keyFor(el);
        if (typeof saved[key] === 'string' && saved[key] !== baseline[key]) {
          el.innerHTML = normHtml(saved[key], baseline[key]);
        }
      });
    }

    // Small fixed bar with the toggle, publish, reset buttons and a note.
    var bar = document.createElement('div');
    bar.className = 'edit-bar';
    bar.setAttribute('data-edit-skip', '');
    var status = document.createElement('span');
    status.className = 'edit-status';
    status.textContent = '';
    status.hidden = true;
    var publishBtn = document.createElement('button');
    publishBtn.type = 'button';
    publishBtn.className = 'edit-btn edit-btn--go';
    publishBtn.textContent = 'Save to site';
    publishBtn.hidden = true;
    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'edit-btn';
    resetBtn.textContent = 'Reset';
    resetBtn.hidden = true;
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'edit-btn';
    toggle.textContent = 'Edit text';
    toggle.setAttribute('aria-pressed', 'false');
    toggle.id = 'editToggle';
    publishBtn.id = 'editPublish';
    resetBtn.id = 'editReset';
    bar.appendChild(status);
    bar.appendChild(publishBtn);
    bar.appendChild(resetBtn);
    bar.appendChild(toggle);
    body.appendChild(bar);

    var on = false;
    var dirty = false;
    var saveTimer = null;
    var publishing = false;
    var statusMsg = '';

    var hasStored = function () {
      try {
        for (var i = 0; i < window.localStorage.length; i++) {
          var k = window.localStorage.key(i);
          if (k && k.indexOf(PREFIX) === 0) return true;
        }
      } catch (err) {}
      return false;
    };

    var pendingStored = hasStored();

    var refreshBar = function () {
      toggle.textContent = on ? 'Done' : 'Edit text';
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      resetBtn.hidden = !on || publishing;
      publishBtn.hidden = !(on || pendingStored || publishing);
      publishBtn.disabled = publishing;
      status.hidden = !(statusMsg || on || pendingStored || publishing);
      status.textContent = statusMsg || 'Saved in this browser';
    };

    var setStatus = function (msg) {
      statusMsg = msg || '';
      pendingStored = hasStored();
      refreshBar();
    };

    var save = function () {
      window.clearTimeout(saveTimer);
      if (!dirty) return;
      var data = {};
      var count = 0;
      editables.forEach(function (el) {
        var key = keyFor(el);
        var html = normHtml(el.innerHTML, baseline[key] || '');
        if (html !== baseline[key]) { data[key] = html; count++; }
      });
      try {
        if (count) window.localStorage.setItem(KEY, JSON.stringify(data));
        else window.localStorage.removeItem(KEY);
        dirty = false;
      } catch (err) {
        // Storage may be full or blocked; editing still works for this visit.
      }
      pendingStored = hasStored();
      refreshBar();
    };

    var queueSave = function () {
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(save, 200);
    };

    var setEditable = function (state) {
      editables.forEach(function (el) {
        if (state) {
          el.setAttribute('contenteditable', 'plaintext-only');
          // Browsers without plaintext-only fall back to normal editing.
          if (el.contentEditable !== 'plaintext-only') el.setAttribute('contenteditable', 'true');
          el.setAttribute('spellcheck', 'true');
        } else {
          el.removeAttribute('contenteditable');
          el.removeAttribute('spellcheck');
        }
      });
    };

    var setMode = function (state) {
      if (on === state) return;
      on = state;
      body.classList.toggle('edit-mode', on);
      setEditable(on);
      if (!on) save();
      if (on) statusMsg = '';
      refreshBar();
    };

    var b64encode = function (str) {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i += 0x8000) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      }
      return btoa(bin);
    };

    var b64decode = function (s) {
      var bin = atob(String(s || '').replace(/\s+/g, ''));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    };

    // Apply saved edits to the HTML source of a page, using the same element
    // keys the editor uses in the browser.
    var applyEditsToSource = function (source, edits) {
      var doc = new DOMParser().parseFromString(source, 'text/html');
      if (!doc || !doc.body) return source;
      var map = {};
      collectIn(doc.body).forEach(function (el) { map[keyIn(el, doc.body)] = el; });
      Object.keys(edits).forEach(function (key) {
        var el = map[key];
        if (el && typeof edits[key] === 'string') {
          el.innerHTML = normHtml(edits[key], el.innerHTML);
        }
      });
      return '<!doctype html>\n' + doc.documentElement.outerHTML + '\n';
    };

    var getToken = function () {
      var token = '';
      try { token = window.sessionStorage.getItem('dajin-edit-token') || ''; } catch (err) {}
      if (!token) {
        token = window.prompt('Paste a GitHub fine-grained token with Contents read and write access to ' + REPO + '. It stays in this browser tab.');
        token = token ? token.trim() : '';
        if (token) { try { window.sessionStorage.setItem('dajin-edit-token', token); } catch (err) {} }
      }
      return token;
    };

    var publishFile = function (item, token) {
      var headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' };
      return window.fetch(API + item.file + '?ref=main', { headers: headers, cache: 'no-store' })
        .then(function (res) {
          if (res.status === 401) { var e1 = new Error('GitHub did not accept the token'); e1.token = true; throw e1; }
          if (res.status === 404) throw new Error('The token cannot open ' + item.file);
          if (!res.ok) throw new Error('GitHub error ' + res.status);
          return res.json();
        })
        .then(function (data) {
          var source = b64decode(data.content);
          var updated = applyEditsToSource(source, item.edits);
          if (updated === source) return false;
          return window.fetch(API + item.file, {
            method: 'PUT',
            headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: 'Update text in ' + item.file + ' from the in-browser editor',
              content: b64encode(updated),
              sha: data.sha,
              branch: 'main'
            })
          }).then(function (res) {
            if (res.status === 401) { var e2 = new Error('GitHub did not accept the token'); e2.token = true; throw e2; }
            if (res.status === 409 || res.status === 422) throw new Error('The site file changed on GitHub. Reload and try again.');
            if (!res.ok) throw new Error('GitHub error ' + res.status);
            return true;
          });
        });
    };

    var publish = function () {
      if (publishing) return;
      if (on) save();
      var items = [];
      try {
        for (var i = 0; i < window.localStorage.length; i++) {
          var key = window.localStorage.key(i);
          if (!key || key.indexOf(PREFIX) !== 0) continue;
          var pathName = key.slice(PREFIX.length);
          if (pathName.indexOf(SITE_ROOT) !== 0) continue;
          var rel = pathName.slice(SITE_ROOT.length);
          var file = rel === '' ? 'index.html' : (/^projects\/[a-z0-9-]+\/$/.test(rel) ? rel + 'index.html' : null);
          if (!file) continue;
          var edits = JSON.parse(window.localStorage.getItem(key) || 'null');
          if (edits && typeof edits === 'object' && Object.keys(edits).length) {
            items.push({ key: key, file: file, edits: edits });
          }
        }
      } catch (err) {}
      if (!items.length) { setStatus('No edits to save yet'); return; }
      var token = getToken();
      if (!token) return;
      publishing = true;
      statusMsg = 'Saving to site…';
      refreshBar();
      var savedCount = 0;
      var chain = Promise.resolve();
      items.forEach(function (item) {
        chain = chain.then(function () {
          return publishFile(item, token).then(function (changed) {
            if (changed) savedCount++;
            try { window.localStorage.removeItem(item.key); } catch (err) {}
          });
        });
      });
      chain.then(function () {
        publishing = false;
        setStatus(savedCount ? 'Saved to site. It goes live in about a minute.' : 'The site already has these edits.');
      }).catch(function (err) {
        publishing = false;
        if (err && err.token) { try { window.sessionStorage.removeItem('dajin-edit-token'); } catch (e) {} }
        setStatus((err && err.message) || 'Could not save to the site');
      });
    };

    toggle.addEventListener('click', function () { setMode(!on); });
    publishBtn.addEventListener('click', publish);
    resetBtn.addEventListener('click', function () {
      try { window.localStorage.removeItem(KEY); } catch (err) {}
      window.location.reload();
    });

    body.addEventListener('input', function (e) {
      if (!on) return;
      var t = e.target;
      if (t && t.closest && t.closest('.edit-bar')) return;
      dirty = true;
      queueSave();
    });

    // Links stay editable instead of navigating while edit mode is on.
    body.addEventListener('click', function (e) {
      if (!on) return;
      var t = e.target;
      if (t && t.closest && t.closest('[contenteditable]') && t.closest('a[href]')) e.preventDefault();
    });

    // Paste as plain text only, even in browsers without plaintext-only.
    body.addEventListener('paste', function (e) {
      if (!on) return;
      var t = e.target;
      if (!t || !t.closest || !t.closest('[contenteditable]')) return;
      if (document.queryCommandSupported && document.queryCommandSupported('insertText')) {
        e.preventDefault();
        var text = e.clipboardData ? e.clipboardData.getData('text/plain') : '';
        document.execCommand('insertText', false, text);
      }
    });

    body.addEventListener('keydown', function (e) {
      if (on && e.key === 'Escape') {
        setMode(false);
        toggle.focus();
      }
    });

    window.addEventListener('beforeunload', function () {
      if (on) save();
    });

    refreshBar();
  })();

  // Footer year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Local time in Harlingen, Texas (Central Time)
  var clock = document.getElementById('localTime');
  if (clock) {
    var fmt = null;
    try {
      fmt = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'America/Chicago'
      });
    } catch (err) {
      fmt = null;
    }
    if (fmt) {
      var tick = function () { clock.textContent = fmt.format(new Date()); };
      tick();
      window.setInterval(tick, 30000);
    }
  }

  // Home page: highlight the section you are reading in the index
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

  if (links.length && sections.length && 'IntersectionObserver' in window) {
    var visible = {};

    var mark = function (id) {
      links.forEach(function (link) {
        if (link.getAttribute('data-section') === id) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    var pick = function () {
      var current = null;
      sections.forEach(function (section) {
        if (visible[section.id]) current = section.id;
      });
      if (current) mark(current);
    };

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        visible[entry.target.id] = entry.isIntersecting;
      });
      pick();
    }, { rootMargin: '-25% 0px -55% 0px', threshold: 0 });

    sections.forEach(function (section) { io.observe(section); });

    // At the very bottom, keep About active
    window.addEventListener('scroll', function () {
      var doc = document.documentElement;
      if ((window.innerHeight + window.scrollY) >= doc.scrollHeight - 4) mark('about');
    }, { passive: true });
  }

  // Motion via anime.js. The page is fully visible by default; motion starts
  // only when anime.js is loaded and reduced motion is not requested.
  (function () {
    var A = window.anime;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!A || reduce) return;

    var rule = document.querySelector('.margin-rule');
    var cards = document.querySelectorAll('#work .project-card');
    var hero = document.querySelector('.page-hero');
    var heroVisual = document.querySelector('.hero-visual');

    try {
      // Home: the red margin rule draws down, then the five project cards
      // settle in. Project pages: rule, hero text and hero visual ease in.
      if (rule) A.set(rule, { scaleY: 0 });
      if (cards.length) A.set(cards, { opacity: 0, translateX: -12 });
      if (hero) A.set(hero, { opacity: 0, translateY: 10 });
      if (heroVisual) A.set(heroVisual, { opacity: 0, translateY: 12 });

      var intro = A.timeline({ easing: 'easeOutQuad' });

      if (rule) {
        intro.add({ targets: rule, scaleY: 1, duration: 640, easing: 'easeOutQuart' }, 0);
      }

      if (cards.length) {
        intro.add({
          targets: cards,
          opacity: 1,
          translateX: 0,
          duration: 400,
          delay: A.stagger(70)
        }, rule ? 140 : 60);
      }

      if (hero) {
        intro.add({ targets: hero, opacity: 1, translateY: 0, duration: 380 }, rule ? 80 : 0);
      }

      if (heroVisual) {
        intro.add({ targets: heroVisual, opacity: 1, translateY: 0, duration: 440 }, rule ? 200 : 120);
      }
    } catch (err) {
      // Never leave content hidden if the intro fails.
      if (rule) A.set(rule, { scaleY: 1 });
      if (cards.length) A.set(cards, { opacity: 1, translateX: 0 });
      if (hero) A.set(hero, { opacity: 1, translateY: 0 });
      if (heroVisual) A.set(heroVisual, { opacity: 1, translateY: 0 });
      return;
    }

    // Small pointer and keyboard tweens for the margin notes
    var notes = document.querySelectorAll('.margin-note');
    Array.prototype.forEach.call(notes, function (note) {
      var summary = note.querySelector('summary');
      var star = note.querySelector('.star');
      var body = note.querySelector('p');
      if (!summary) return;

      var turnStar = function (deg) {
        if (star) A({ targets: star, rotate: deg, duration: 180, easing: 'easeOutQuad' });
      };
      var nudge = function (x) {
        A({ targets: summary, translateX: x, duration: 150, easing: 'easeOutQuad' });
      };

      summary.addEventListener('pointerenter', function () {
        nudge(2);
        if (!note.open) turnStar(24);
      });
      summary.addEventListener('pointerleave', function () {
        nudge(0);
        if (!note.open) turnStar(0);
      });
      summary.addEventListener('focus', function () {
        nudge(2);
        if (!note.open) turnStar(24);
      });
      summary.addEventListener('blur', function () {
        nudge(0);
        if (!note.open) turnStar(0);
      });
      note.addEventListener('toggle', function () {
        if (note.open && body) {
          A({ targets: body, opacity: [0, 1], translateY: [-5, 0], duration: 220, easing: 'easeOutQuad' });
        }
        turnStar(note.open ? 45 : 0);
      });
    });
  })();
})();
