/* Cobalt Tech Hub: site behaviour.
   Edit the two values below once and every WhatsApp button on the site updates. */
(function () {
  'use strict';

  var WA_NUMBER = '2349068871537'; // digits only, with country code
  var BUSINESS = 'Cobalt Tech Hub';

  var doc = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  if (hasIO && !reduce) { doc.classList.add('js'); }

  /* ---------- WhatsApp links ---------- */
  function waLink(text) {
    return 'https://wa.me/' + WA_NUMBER + (text ? '?text=' + encodeURIComponent(text) : '');
  }
  $$('[data-wa]').forEach(function (a) {
    a.setAttribute('href', waLink(a.getAttribute('data-text') || ''));
  });

  /* ---------- Smooth scrolling (Lenis, with native fallback) ---------- */
  var lenis = null;
  if (window.Lenis && !reduce) {
    try {
      lenis = new window.Lenis({ duration: 1.1, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
      var raf = function (time) { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }
  function scrollToTarget(el) {
    var offset = -(($('.site-header') || {}).offsetHeight || 72) - 8;
    if (lenis) { lenis.scrollTo(el, { offset: offset }); }
    else {
      var y = el.getBoundingClientRect().top + window.pageYOffset + offset;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) { e.preventDefault(); if (lenis) { lenis.scrollTo(0); } else { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } return; }
      var el = $(id);
      if (!el) { return; }
      e.preventDefault();
      closeMenu();
      scrollToTarget(el);
      if (history.replaceState) { try { history.replaceState(null, '', id); } catch (err) {} }
    });
  });
  if (location.hash.length > 1) {
    window.addEventListener('load', function () {
      var el = null;
      try { el = $(location.hash); } catch (e) {}
      if (el) { setTimeout(function () { scrollToTarget(el); }, 150); }
    });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = $('.nav-toggle');
  var menu = $('#menu');
  var closeBtn = $('[data-menu-close]');
  function closeMenu(returnFocus) {
    if (!toggle || !menu || !menu.classList.contains('open')) { return; }
    toggle.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
    doc.style.overflow = '';
    if (lenis) { lenis.start(); }
    if (returnFocus === true) { toggle.focus(); }
  }
  function openMenu() {
    toggle.setAttribute('aria-expanded', 'true');
    menu.classList.add('open');
    if (lenis) { lenis.stop(); } else { doc.style.overflow = 'hidden'; }
    setTimeout(function () { if (closeBtn) { closeBtn.focus(); } }, 60);
  }
  if (toggle && menu) {
    toggle.addEventListener('click', openMenu);
    if (closeBtn) { closeBtn.addEventListener('click', function () { closeMenu(true); }); }
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { closeMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(true); } });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1000) { closeMenu(false); } });
  }

  /* ---------- Header state, progress bar, back to top, parallax ---------- */
  var header = $('.site-header');
  var ringBar = $('.ring-bar');
  var RING = 150.8;
  var toTop = $('.totop');
  var parallax = reduce ? [] : $$('[data-parallax]');
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset || doc.scrollTop;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    if (header) { header.classList.toggle('scrolled', y > 20); }
    if (ringBar) { ringBar.style.strokeDashoffset = (RING * (1 - Math.min(1, y / max))).toFixed(1); }
    if (toTop) { toTop.classList.toggle('show', y > 400); }
    parallax.forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      var r = el.getBoundingClientRect();
      var mid = r.top + r.height / 2 - window.innerHeight / 2;
      el.style.transform = 'translate3d(0,' + (-mid * speed).toFixed(1) + 'px,0)';
    });
    ticking = false;
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req);
  if (lenis) { lenis.on('scroll', req); }
  onScroll();
  if (toTop) {
    toTop.addEventListener('click', function () {
      if (lenis) { lenis.scrollTo(0); } else { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
    });
  }

  /* ---------- Split headline words ---------- */
  $$('.split-words').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>';
    }).join(' ');
  });

  /* ---------- Reveal on scroll ---------- */
  $$('.stagger').forEach(function (parent) {
    $$(':scope > *', parent).forEach(function (child, i) {
      child.classList.add('reveal');
      child.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
    });
  });
  var counters = $$('[data-count]');
  counters.forEach(function (el) { el.dataset.final = el.textContent; });

  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null;
    var dur = 1600;
    function step(ts) {
      if (start === null) { start = ts; }
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.innerHTML = Math.round(end * eased).toLocaleString('en-NG') + (suffix ? '<em>' + suffix + '</em>' : '');
      if (p < 1) { requestAnimationFrame(step); }
    }
    requestAnimationFrame(step);
  }

  if (hasIO && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var el = entry.target;
        el.classList.add('in');
        if (el.hasAttribute('data-count')) { countUp(el); }
        if (el.classList.contains('reveal')) { setTimeout(function () { el.style.setProperty('--d', '0s'); }, 1500); }
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal, .split-words, .steps').forEach(function (el) { io.observe(el); });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Tilt cards (fine pointers only) ---------- */
  if (!reduce && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.tilt').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * 8).toFixed(2) + 'deg) rotateX(' + (-y * 6).toFixed(2) + 'deg)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- Accordion ---------- */
  $$('.acc').forEach(function (acc) {
    var items = $$('.acc-item', acc);
    items.forEach(function (item) {
      var btn = $('.acc-q', item);
      btn.addEventListener('click', function () {
        var willOpen = !item.classList.contains('open');
        items.forEach(function (o) {
          o.classList.remove('open');
          $('.acc-q', o).setAttribute('aria-expanded', 'false');
        });
        if (willOpen) { item.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      });
    });
  });

  /* ---------- Tabs (repair categories) ---------- */
  $$('[data-tabs]').forEach(function (wrap) {
    var tabs = $$('[role=tab]', wrap);
    var panels = $$('[role=tabpanel]', wrap);
    function select(tab) {
      tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); t.tabIndex = t === tab ? 0 : -1; });
      panels.forEach(function (p) { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') { n = tabs[(i + 1) % tabs.length]; }
        if (e.key === 'ArrowLeft') { n = tabs[(i - 1 + tabs.length) % tabs.length]; }
        if (n) { e.preventDefault(); n.focus(); select(n); }
      });
    });
  });

  /* ---------- Shop filter ---------- */
  var filterBar = $('[data-filter]');
  if (filterBar) {
    var chips = $$('button', filterBar);
    var items = $$('.prod');
    var counter = $('#shop-count');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var cat = chip.getAttribute('data-cat');
        chips.forEach(function (c) { c.setAttribute('aria-selected', c === chip ? 'true' : 'false'); });
        var shown = 0;
        items.forEach(function (item) {
          var match = cat === 'all' || item.getAttribute('data-cat') === cat;
          if (match) {
            shown++;
            if (item.hidden) { item.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { item.classList.remove('is-out'); }); }); }
          } else if (!item.hidden) {
            item.classList.add('is-out');
            setTimeout(function () { if (item.classList.contains('is-out')) { item.hidden = true; } }, 280);
          }
        });
        if (counter) { counter.textContent = shown + (shown === 1 ? ' item' : ' items'); }
      });
    });
  }

  /* ---------- Copy buttons ---------- */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () { var old = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = old; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { btn.textContent = 'Select and copy'; });
      } else { btn.textContent = 'Select and copy'; }
    });
  });

  /* ---------- Forms: build a WhatsApp message ---------- */
  $$('form[data-form]').forEach(function (form) {
    var result = $('.result:not(.sent)', form.parentNode);
    form.setAttribute('novalidate', '');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('.field', form).forEach(function (f) {
        var input = $('input,select,textarea', f);
        var msg = $('.msg', f);
        var bad = false;
        if (!input) { return; }
        var v = input.value.trim();
        if (input.required && !v) { bad = true; if (msg) { msg.textContent = 'Please fill this in.'; } }
        else if (input.type === 'tel' && v && !/^[+()\d\s-]{7,}$/.test(v)) { bad = true; if (msg) { msg.textContent = 'Enter a valid phone number.'; } }
        else if (input.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) { bad = true; if (msg) { msg.textContent = 'Enter a valid email address.'; } }
        else if (msg) { msg.textContent = ''; }
        f.classList.toggle('err', bad);
        if (bad && ok) { input.focus(); }
        if (bad) { ok = false; }
      });
      if (!ok) { return; }
      var emailTo = form.getAttribute('data-email');
      if (emailTo) {
        var hp = $('.hp', form);
        if (hp && hp.value) { return; }
        var payload = { _subject: 'New enquiry from the Cobalt Tech Hub website', _template: 'table', _captcha: 'false' };
        $$('.field', form).forEach(function (f) {
          var inp = $('input,select,textarea', f);
          if (inp && inp.name) { payload[inp.name] = inp.value.trim(); }
        });
        var sendBtn = $('button[type=submit]', form);
        var sendLabel = sendBtn.innerHTML;
        sendBtn.disabled = true;
        sendBtn.textContent = 'Sending...';
        var sent = $('.sent', form.parentNode);
        var failNote = $('.fail-note', form.parentNode);
        if (sent) { sent.hidden = true; }
        if (result) { result.hidden = true; }
        fetch('https://formsubmit.co/ajax/' + encodeURIComponent(emailTo), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (r) { return r.json(); }).then(function (j) {
          if (j && (j.success === true || j.success === 'true')) {
            form.reset();
            if (sent) { sent.hidden = false; focusPanel(sent); }
          } else { throw new Error('send failed'); }
        }).catch(function () {
          showWhatsApp(true);
        }).then(function () { sendBtn.disabled = false; sendBtn.innerHTML = sendLabel; });
        return;
      }
      showWhatsApp(false);
      function focusPanel(el) {
        if (lenis) { lenis.scrollTo(el, { offset: -120 }); } else { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); }
      }
      function showWhatsApp(failed) {
        var lines = ['Hello ' + BUSINESS + ','];
        $$('.field', form).forEach(function (f) {
          var input = $('input,select,textarea', f);
          var label = $('label', f);
          if (input && label && input.value.trim()) { lines.push(label.textContent.replace('*', '').trim() + ': ' + input.value.trim()); }
        });
        var text = lines.join('\n');
        if (result) {
          $('pre', result).textContent = text;
          $('a', result).setAttribute('href', waLink(text));
          $('[data-copy-msg]', result).setAttribute('data-copy', text);
          var note = $('.fail-note', result);
          if (note) { note.hidden = !failed; }
          result.hidden = false;
          focusPanel(result);
        }
      }
    });
  });

  /* ---------- Footer year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
