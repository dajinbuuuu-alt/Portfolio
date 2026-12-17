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

  // Highlight the section you are reading in the index
  var links = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  if (!links.length || !sections.length || !('IntersectionObserver' in window)) return;

  var visible = {};

  function mark(id) {
    links.forEach(function (link) {
      if (link.getAttribute('data-section') === id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function pick() {
    var current = null;
    sections.forEach(function (section) {
      if (visible[section.id]) current = section.id;
    });
    if (current) mark(current);
  }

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
})();
