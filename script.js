(function () {
  'use strict';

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
