const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

document.addEventListener('DOMContentLoaded', () => {
  const tocSync = setupToc();
  setupTabs(tocSync);
  setupPlayground('ios');
  setupPlayground('android');
  setupChecklist();
  setupSmoothScroll();
  setupSearch();
  setupBackToTop();
  setupScrollReveal();

  addEventListener('keydown', e => { if (e.key === 'Tab') document.body.classList.add('keyboard-nav'); });
  addEventListener('mousedown', () => document.body.classList.remove('keyboard-nav'));
});

function setupTabs(onChange) {
  const tabs = $$('.tab');
  const panels = $$('.panel');
  if (!tabs.length) return;

  function activate(tab) {
    tabs.forEach(t => {
      const on = t === tab;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });

    const id = tab.dataset.tab;
    panels.forEach(p => {
      const on = p.id === `${id}-panel`;
      p.classList.toggle('active', on);
      if (on) p.tabIndex = 0;
      else p.removeAttribute('tabindex');
    });

    onChange?.(id);
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', e => {
      const i = tabs.indexOf(tab);
      let next;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs.at(-1);
      else return;

      e.preventDefault();
      activate(next);
      next.focus();
    });
  });
}

/* ------------------------------------------------------------------ *
 * Component playground
 *
 * Two screens with identical content, one built on fixed heights and
 * single-line labels, one built to let content decide its own size. Every
 * failure reported to the reader is measured from the laid-out DOM, so the
 * panel cannot claim a break the browser did not actually produce.
 * ------------------------------------------------------------------ */

const PLAYGROUND_DATA = {
  ios: {
    steps: ['xSmall', 'Small', 'Medium', 'Large (Default)', 'xLarge', 'xxLarge',
      'xxxLarge', 'AX1', 'AX2', 'AX3', 'AX4', 'AX5'],
    belowDefault: [0.8, 0.9, 0.95],
    defaultIndex: 3,
    // Measured factors at AX5, matching the iOS table further down the page.
    maxFactorByBase: { 12: 3.17, 17: 3.12, 28: 2.14, 34: 2.24 },
    minTarget: 44,
    targetUnit: 'pt',
    roles: { topbar: 17, cardTitle: 20, cardBody: 17, button: 17, rowLabel: 17, rowMeta: 15, tabLabel: 10 },
  },
  android: {
    steps: ['0.85x', '1.0x (Default)', '1.15x', '1.3x', '1.5x', '1.8x', '2.0x'],
    settings: [0.85, 1, 1.15, 1.3, 1.5, 1.8, 2],
    defaultIndex: 1,
    // Measured factors at the 2.0x setting, matching the Android table.
    maxFactorByBase: { 8: 2.1, 12: 1.75, 14: 1.64, 16: 1.56, 24: 1.42, 57: 1.12 },
    minTarget: 48,
    targetUnit: 'dp',
    roles: { topbar: 22, cardTitle: 16, cardBody: 14, button: 14, rowLabel: 16, rowMeta: 12, tabLabel: 12 },
  },
};

// Platforms publish a factor for only a handful of base sizes. A base that
// falls between two of them is interpolated rather than rounded to one.
function factorAtMax(base, table) {
  const bases = Object.keys(table).map(Number).sort((a, b) => a - b);
  if (base <= bases[0]) return table[bases[0]];
  if (base >= bases.at(-1)) return table[bases.at(-1)];
  const upper = bases.find(b => b >= base);
  const lower = bases[bases.indexOf(upper) - 1];
  return table[lower] + (table[upper] - table[lower]) * ((base - lower) / (upper - lower));
}

// The curve is the whole point: every role carries its own base size, so every
// role gets its own factor. Nothing here is a single page-wide multiplier.
function scaleFactor(data, base, index) {
  const max = factorAtMax(base, data.maxFactorByBase);

  if (data.settings) {
    const setting = data.settings[index];
    return setting <= 1 ? setting : 1 + (max - 1) * (setting - 1);
  }

  if (index < data.defaultIndex) return data.belowDefault[index];
  const span = data.steps.length - 1 - data.defaultIndex;
  return 1 + (max - 1) * ((index - data.defaultIndex) / span);
}

function setupPlayground(platform) {
  const data = PLAYGROUND_DATA[platform];
  const slider = $(`#${platform}-pg-scale`);
  if (!slider) return;

  const value = $(`#${platform}-pg-scale-value`);
  const phone = $(`#${platform}-pg-phone`);
  const body = $(`#${platform}-pg-body`);
  const report = $(`#${platform}-pg-report`);
  const modes = $$(`input[name="${platform}-pg-mode"]`);
  const roleEls = $$('[data-role]', phone);

  const overflowsX = el => el.scrollWidth > el.clientWidth + 1;
  const overflowsY = el => el.scrollHeight > el.clientHeight + 1;

  const CHECKS = [
    {
      sel: '.pg-card',
      sc: '1.4.4 Resize Text',
      test: overflowsY,
      say: () => 'The order card clips its own content: the text is now taller than the height the card was given.',
    },
    {
      sel: '.pg-btn',
      sc: '1.4.4 Resize Text',
      test: overflowsX,
      say: () => 'The button label is cut off, because the button is held to one line.',
    },
    {
      sel: '.pg-row',
      sc: '1.4.10 Reflow',
      test: overflowsX,
      say: n => `${n} of 3 list rows cut their text off at the edge of the row.`,
    },
    {
      sel: '.pg-tab-label',
      sc: '1.4.4 Resize Text',
      test: overflowsX,
      say: n => `${n} of 4 tab labels are truncated.`,
    },
    {
      sel: '.pg-btn, .pg-row, .pg-tab',
      sc: '2.5.8 Target Size (Minimum)',
      test: el => {
        const box = el.getBoundingClientRect();
        // A hidden panel reports every box as zero. Nothing there is a
        // target yet, so there is nothing to measure.
        if (!box.height && !box.width) return false;
        return box.height < data.minTarget - 0.5;
      },
      say: n => `${n} ${n === 1 ? 'target is' : 'targets are'} now shorter than ${data.minTarget}${data.targetUnit}.`,
    },
    {
      sel: '[data-role]',
      sc: '1.4.12 Text Spacing',
      test: el => {
        const cs = getComputedStyle(el);
        const lh = parseFloat(cs.lineHeight);
        return Number.isFinite(lh) && lh < parseFloat(cs.fontSize);
      },
      say: n => `Line boxes overlap in ${n} ${n === 1 ? 'place' : 'places'}: the line height is pinned and the text has outgrown it.`,
    },
  ];

  let lastSignature = null;

  function render(findings) {
    if (!findings.length) {
      report.innerHTML =
        '<p class="pg-clean">Nothing is clipped, truncated or overlapping, and every target still meets the minimum size.</p>';
      return;
    }
    report.innerHTML = `<ul class="pg-findings">${findings.map(f => `
      <li class="pg-finding">
        <span class="pg-sc">${f.sc}</span>
        <span class="pg-finding-text">${f.text}</span>
      </li>`).join('')}</ul>`;
  }

  function update() {
    const index = Number(slider.value);
    const mode = (modes.find(m => m.checked) || modes[0]).value;

    value.textContent = data.steps[index];
    slider.setAttribute('aria-valuetext', data.steps[index]);
    phone.classList.toggle('is-naive', mode === 'naive');
    phone.classList.toggle('is-resilient', mode === 'resilient');

    for (const el of roleEls) {
      const base = data.roles[el.dataset.role];
      if (base) el.style.fontSize = `${(base * scaleFactor(data, base, index)).toFixed(2)}px`;
    }

    // Reading a layout property below forces the browser to flush layout, so
    // the measurements are of the screen as it now stands. No frame callback
    // is involved, which keeps this correct even when the tab is not painting.
    const findings = [];
    for (const check of CHECKS) {
      const hits = $$(check.sel, phone).filter(check.test);
      if (hits.length) findings.push({ sc: check.sc, text: check.say(hits.length) });
    }

    // The panel is a live region. Rewriting it on every slider event would
    // talk over the reader, so it only changes when the findings change.
    const signature = findings.map(f => `${f.sc}|${f.text}`).join('~');
    if (signature !== lastSignature) {
      lastSignature = signature;
      render(findings);
    }

    // A scrollable box needs to be reachable by keyboard, but only while it
    // can really be scrolled. The naive screen clips with overflow: hidden,
    // where a tab stop would land on something the reader cannot move.
    const scrollable = /^(auto|scroll)$/.test(getComputedStyle(body).overflowY);
    if (scrollable && overflowsY(body)) {
      body.setAttribute('role', 'region');
      body.setAttribute('tabindex', '0');
    } else {
      body.removeAttribute('role');
      body.removeAttribute('tabindex');
    }
  }

  slider.addEventListener('input', update);
  modes.forEach(m => m.addEventListener('change', update));

  // Panels start hidden, and a hidden panel has no layout to measure. Watch
  // for the screen gaining a size and take the measurements again then.
  if ('ResizeObserver' in window) {
    let seen = '';
    new ResizeObserver(entries => {
      const box = entries[0].contentRect;
      const size = `${Math.round(box.inlineSize)}x${Math.round(box.blockSize)}`;
      if (size === seen) return;
      seen = size;
      update();
    }).observe(phone);
  }

  update();
}

function setupChecklist() {
  $$('.checklist-item input[type="checkbox"]').forEach(box => {
    box.addEventListener('change', () => {
      const item = box.closest('.checklist-item');
      item.style.textDecoration = box.checked ? 'line-through' : '';
      item.style.color = box.checked ? 'var(--color-text-tertiary)' : '';
    });
  });
}

function setupSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href.length < 2) return;

      const target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      if (target.tabIndex < 0) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    });
  });
}

function setupToc() {
  const items = $$('.toc-item');
  const links = $$('.toc-list a');

  function syncToPanel(panelId) {
    items.forEach(item => {
      const show = !item.dataset.panel || item.dataset.panel === panelId;
      item.style.display = show ? '' : 'none';
    });
  }

  function highlight() {
    let best = null;
    let bestDist = Infinity;
    links.forEach(link => {
      const target = $(link.getAttribute('href'));
      if (!target) return;
      const dist = Math.abs(target.getBoundingClientRect().top - 100);
      if (dist < bestDist) {
        bestDist = dist;
        best = link;
      }
    });
    links.forEach(l => l.classList.toggle('toc-active', l === best));
  }

  window.addEventListener('scroll', highlight, { passive: true });
  syncToPanel('ios');
  highlight();

  return syncToPanel;
}

function setupSearch() {
  const input = $('#guide-search');
  const count = $('#search-count');
  if (!input) return;

  const originals = new Map();

  function reset() {
    originals.forEach((html, el) => { el.innerHTML = html; });
    originals.clear();
  }

  function run(query) {
    reset();

    if (query.length < 2) {
      count.textContent = '';
      return;
    }

    const re = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    let hits = 0;

    $$('.panel p, .panel li, .panel h3, .panel h4, .panel h5, .panel h6, .panel td, .panel caption')
      .forEach(el => {
        if (el.querySelector('code, pre')) return;
        if (!re.test(el.textContent)) return;
        re.lastIndex = 0;

        originals.set(el, el.innerHTML);
        el.innerHTML = el.innerHTML.replace(re, m => `<mark class="search-highlight">${m}</mark>`);
        hits++;
      });

    $('.search-highlight')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    count.textContent = hits ? `${hits} match${hits === 1 ? '' : 'es'}` : 'No matches';
  }

  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => run(input.value.trim()), 250);
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      input.value = '';
      run('');
      input.blur();
    }
  });
}

function setupBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 2000);
  }, { passive: true });

  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function setupScrollReveal() {
  const cards = $$('.type-card, .practice-card, .checklist-card');
  if (!cards.length || !('IntersectionObserver' in window)) return;

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('animate-in');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '50px' });

  cards.forEach(c => io.observe(c));
}
