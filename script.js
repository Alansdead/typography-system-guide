const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

document.addEventListener('DOMContentLoaded', () => {
  const tocSync = setupToc();
  setupTabs(tocSync);
  setupPlayground('ios');
  setupPlayground('android');
  setupScrollRegions();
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
    // Tick labels under the slider, short enough for twelve to fit at 320px.
    ticks: ['xS', 'S', 'M', 'L', 'xL', 'xxL', 'xxxL', 'AX1', 'AX2', 'AX3', 'AX4', 'AX5'],
    defaultIndex: 3,
    // The readout names the size of this role at the selected step.
    readout: { role: 'cardBody', name: 'Body text', unit: 'pt', unitName: 'points' },
    // Point sizes per step, from the Dynamic Type tables in Apple's Human
    // Interface Guidelines. One entry for each step above, in order.
    styles: {
      title3: [17, 18, 19, 20, 22, 24, 26, 31, 37, 43, 49, 55],
      body: [14, 15, 16, 17, 19, 21, 23, 28, 33, 40, 47, 53],
      subhead: [12, 13, 14, 15, 17, 19, 21, 25, 30, 36, 42, 49],
      caption2: [11, 11, 11, 11, 13, 15, 17, 20, 24, 29, 34, 40],
    },
    // The iOS system tab bar keeps its labels at one size and offers the Large
    // Content Viewer from AX1 up. The resilient screen does the same. The
    // navigation bar title has no role here: the system never scales it.
    largeContentFrom: 7,
    guidance: { size: 44, unit: 'pt', label: 'Apple guidance, not WCAG' },
    roles: {
      cardTitle: 'title3', cardBody: 'body', button: 'body',
      rowLabel: 'body', rowMeta: 'subhead', tabLabel: 'caption2',
    },
  },
  android: {
    steps: ['0.85x', '1.0x (Default)', '1.15x', '1.3x', '1.5x', '1.8x', '2.0x'],
    ticks: ['0.85', '1.0', '1.15', '1.3', '1.5', '1.8', '2.0'],
    settings: [0.85, 1, 1.15, 1.3, 1.5, 1.8, 2],
    defaultIndex: 1,
    readout: { role: 'cardBody', name: '14sp text at', unit: 'dp', unitName: 'dp' },
    // Lookup tables from FontScaleConverterFactory in the Android source.
    fromSp: [8, 10, 12, 14, 18, 20, 24, 30, 100],
    toDp: {
      1.15: [9.2, 11.5, 13.8, 16.4, 19.8, 21.8, 25.2, 30, 100],
      1.3: [10.4, 13, 15.6, 18.8, 21.6, 23.6, 26.4, 30, 100],
      1.5: [12, 15, 18, 22, 24, 26, 28, 30, 100],
      1.8: [14.4, 18, 21.6, 24.4, 27.6, 30.8, 32.8, 34.8, 100],
      2: [16, 20, 24, 26, 30, 34, 36, 38, 100],
    },
    guidance: { size: 48, unit: 'dp', label: 'Android guidance, not WCAG' },
    roles: { topbar: 22, cardTitle: 16, cardBody: 14, button: 14, rowLabel: 16, rowMeta: 12, tabLabel: 12 },
  },
};

// The curve is the whole point: every role looks up its own size, so nothing
// here is a single page-wide multiplier. Android interpolates between the
// published points the same way the platform does.
function sizeAt(data, role, index) {
  const base = data.roles[role];
  if (data.styles) return data.styles[base][index];

  const setting = data.settings[index];
  const to = data.toDp[setting];
  if (!to) return base * setting;

  const from = data.fromSp;
  const upper = from.findIndex(sp => sp >= base);
  if (from[upper] === base) return to[upper];
  const lower = upper - 1;
  const along = (base - from[lower]) / (from[upper] - from[lower]);
  return to[lower] + (to[upper] - to[lower]) * along;
}

function setupPlayground(platform) {
  const data = PLAYGROUND_DATA[platform];
  const slider = $(`#${platform}-pg-scale`);
  if (!slider) return;

  const value = $(`#${platform}-pg-scale-value`);
  const ticks = buildTicks(slider, data);
  const phone = $(`#${platform}-pg-phone`);
  const body = $(`#${platform}-pg-body`);
  const card = $('.pg-card', phone);
  const report = $(`#${platform}-pg-report`);
  const modes = $$(`input[name="${platform}-pg-mode"]`);
  const roleEls = $$('[data-role]', phone);
  const rowCount = $$('.pg-row', phone).length;
  const tabCount = $$('.pg-tab', phone).length;

  const isLaidOut = el => el.getClientRects().length > 0;
  const overflowsX = el => el.scrollWidth > el.clientWidth + 1;
  const overflowsY = el => el.scrollHeight > el.clientHeight + 1;

  // Whether a box cuts the top or bottom off the text inside it. The glyphs
  // are measured, not the line: spare leading falling outside a box is not
  // cut text, and a leading tighter than the text does not hide a real cut.
  function cutsOff(box, text) {
    const style = getComputedStyle(text);
    const spare = (parseFloat(style.lineHeight) - parseFloat(style.fontSize)) / 2 || 0;
    const inner = text.getBoundingClientRect();
    const outer = box.getBoundingClientRect();
    return inner.bottom - spare > outer.bottom + 1 || inner.top + spare < outer.top - 1;
  }

  // True when a box cuts any of the named text inside it, top, bottom or side.
  const cutsAny = (box, sel) => $$(sel, box).some(text =>
    cutsOff(box, text) || overflowsX(text));

  // Each check names the text it depends on, so a break can be placed on
  // either side of the 200% that SC 1.4.4 covers.
  const CHECKS = [
    {
      sel: '.pg-card',
      role: 'cardBody',
      test: el => overflowsX(el) || cutsAny(el, '.pg-card-title, .pg-card-body'),
      say: () => 'The card clips its own content: the text no longer fits the size the card was given.',
    },
    {
      sel: '.pg-btn',
      role: 'button',
      test: el => isLaidOut(el) && el.clientHeight === 0,
      say: () => 'The button is gone. The card has a fixed height, so the growing text squeezed it down to nothing.',
    },
    {
      sel: '.pg-btn',
      role: 'button',
      test: el => el.clientHeight > 0 && cutsAny(el, '.pg-btn-label'),
      say: () => 'The button label is cut off, because it has no room to wrap or grow.',
    },
    {
      sel: '.pg-row',
      role: 'rowLabel',
      test: el => overflowsX(el) || cutsAny(el, '[data-role]'),
      say: n => `${n} of ${rowCount} list rows ${n === 1 ? 'cuts its' : 'cut their'} text off.`,
    },
    {
      sel: '.pg-tab',
      role: 'tabLabel',
      test: el => cutsAny(el, '.pg-tab-label'),
      say: n => `${n} of ${tabCount} tab labels ${n === 1 ? 'is' : 'are'} cut off.`,
    },
    {
      sel: '[data-role]',
      role: 'cardBody',
      test: el => {
        const cs = getComputedStyle(el);
        const lh = parseFloat(cs.lineHeight);
        // A single line has no neighbour to collide with.
        return lh < parseFloat(cs.fontSize) && el.scrollHeight > lh * 1.5;
      },
      say: n => `Lines of text collide in ${n} ${n === 1 ? 'place' : 'places'}: the line height is pinned and the text has outgrown it.`,
    },
    {
      sel: '.pg-btn, .pg-row, .pg-tab',
      label: data.guidance.label,
      // A button crushed to nothing is reported as gone, not as too short.
      test: el => {
        const { height } = el.getBoundingClientRect();
        return el.clientHeight > 0 && height < data.guidance.size - 0.5;
      },
      say: n => `${n} ${n === 1 ? 'target is' : 'targets are'} shorter than the recommended ${data.guidance.size}${data.guidance.unit}.`,
    },
  ];

  function applySizes(index) {
    const systemTabs = data.largeContentFrom && phone.classList.contains('is-resilient');
    for (const el of roleEls) {
      const { role } = el.dataset;
      const step = systemTabs && role === 'tabLabel' ? data.defaultIndex : index;
      el.style.fontSize = `${sizeAt(data, role, step).toFixed(2)}px`;
    }
  }

  const hitsFor = check => $$(check.sel, phone).filter(check.test);

  // What the screen and each piece of its text measure right now.
  const watched = [phone, ...roleEls];
  const sizes = () => watched.map(el => `${el.offsetWidth}x${el.offsetHeight}`).join();

  // The naive screen is one that was drawn at the default text size, with the
  // card frozen at the height that fitted then. That height is read from the
  // layout every time, so the default step is exact at any screen width, in
  // any font, and with any text spacing the reader has applied.
  let baseline = '';

  function freezeCard() {
    phone.classList.add('is-naive');
    phone.classList.remove('is-resilient');
    applySizes(data.defaultIndex);
    card.style.blockSize = 'auto';
    const fitted = Math.ceil(card.getBoundingClientRect().height);
    card.style.blockSize = '';
    if (fitted) phone.style.setProperty('--pg-card-size', `${fitted}px`);
    baseline = sizes();
  }

  // SC 1.4.4 asks for text up to 200%. Neither platform has one step that
  // takes all text to exactly 200%, so a check counts toward 1.4.4 when it
  // fails at or before the first step that takes its own text to 200% or
  // more: AX3 for body text on iOS, where AX2 is only 194%. Where the platform
  // never takes that text to 200%, every step counts, because the platform's
  // own limit is then what can be asked. Walk the steps once per layout and
  // note which checks fail inside that range. Anything that only breaks later
  // is past what 1.4.4 covers.
  const failsBy200 = new Map();

  function checksFailingBy200(mode) {
    const key = `${mode}|${baseline}`;
    if (!failsBy200.has(key)) {
      if (failsBy200.size > 40) failsBy200.clear();
      const failing = new Set();
      const reached = new Set();
      data.steps.forEach((_, i) => {
        applySizes(i);
        CHECKS.forEach(check => {
          if (!check.role || reached.has(check)) return;
          const growth = sizeAt(data, check.role, i) / sizeAt(data, check.role, data.defaultIndex);
          if (hitsFor(check).length) failing.add(check);
          if (growth >= 2) reached.add(check);
        });
      });
      failsBy200.set(key, failing);
    }
    return failsBy200.get(key);
  }

  const largeContent = data.largeContentFrom ? setupLargeContent(phone) : null;
  let lastSignature = null;
  let seen = '';

  function render(findings) {
    if (!findings.length) {
      report.innerHTML =
        '<p class="pg-clean">Nothing is clipped, truncated or overlapping, and every target is still at the recommended size.</p>';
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

    showStep(index);
    freezeCard();
    phone.classList.toggle('is-naive', mode === 'naive');
    phone.classList.toggle('is-resilient', mode === 'resilient');

    // Reading a layout property forces the browser to flush layout, so the
    // measurements are of the screen as it now stands. No frame callback is
    // involved, which keeps this correct even when the tab is not painting.
    const failing = checksFailingBy200(mode);
    applySizes(index);
    largeContent?.enable(mode === 'resilient' && index >= data.largeContentFrom);

    const findings = [];
    for (const check of CHECKS) {
      const hits = hitsFor(check);
      if (!hits.length) continue;
      const sc = check.label
        || (failing.has(check) ? '1.4.4 Resize Text' : 'Past 200%, beyond what 1.4.4 covers');
      findings.push({ sc, text: check.say(hits.length) });
    }

    // The panel is a live region. Rewriting it on every slider event would
    // talk over the reader, so it only changes when the findings change.
    const signature = findings.map(f => `${f.sc}|${f.text}`).join('~');
    if (signature !== lastSignature) {
      lastSignature = signature;
      render(findings);
    }

    // The naive screen clips with overflow: hidden, where a tab stop would
    // land on something the reader cannot move.
    const scrollable = /^(auto|scroll)$/.test(getComputedStyle(body).overflowY);
    setScrollRegion(body, scrollable && overflowsY(body), 'Simulated screen content');

    seen = sizes();
  }

  // Where the slider stands: the step's name, and what that step does to body
  // text, in the platform's unit and as a share of the default size.
  function showStep(index) {
    const { role, name, unit, unitName } = data.readout;
    const size = sizeAt(data, role, index);
    const base = sizeAt(data, role, data.defaultIndex);
    const shown = Math.round(size * 10) / 10;
    const percent = Math.round((size / base) * 100);
    const step = data.steps[index];
    const detail = index === data.defaultIndex
      ? `${name} ${shown}${unit}, the default size`
      : `${name} ${shown}${unit}, ${percent}% of default`;

    value.replaceChildren();
    const stepEl = document.createElement('span');
    stepEl.className = 'pg-value-step';
    stepEl.textContent = step;
    const detailEl = document.createElement('span');
    detailEl.className = 'pg-value-detail';
    detailEl.textContent = detail;
    value.append(stepEl, ' ', detailEl);

    slider.setAttribute('aria-valuetext',
      `${step}. ${detail.replace(unit + ',', ` ${unitName},`)}`);
    ticks.forEach((tick, i) => tick.classList.toggle('is-current', i === index));
  }

  slider.addEventListener('input', update);
  modes.forEach(m => m.addEventListener('change', update));

  // Panels start hidden, and a hidden panel has no layout to measure. Watch
  // for the screen gaining a size and take the measurements again then. The
  // text is watched too: a reader who applies their own text spacing or font
  // changes its size without touching the slider, and the results have to
  // follow. Sizes this script set itself are already in `seen`.
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => {
      if (sizes() !== seen) update();
    });
    watched.forEach(el => observer.observe(el));
  }

  update();
}

// A row of marks under a stepped slider, one per step, so the reader can see
// how many steps there are and which one is selected. The slider itself
// already tells assistive technology all of this, so the row is hidden from it.
function buildTicks(slider, data) {
  const row = document.createElement('div');
  row.className = 'pg-ticks';
  row.setAttribute('aria-hidden', 'true');
  const last = data.ticks.length - 1;
  const marks = data.ticks.map((label, i) => {
    const mark = document.createElement('span');
    mark.className = 'pg-tick';
    if (i === data.defaultIndex) mark.classList.add('is-default');
    mark.style.setProperty('--at', i / last);
    mark.textContent = label;
    row.append(mark);
    return mark;
  });
  slider.after(row);
  return marks;
}

// Simulates the iOS Large Content Viewer. A tab shows its large label on hover,
// focus or tap. Per SC 1.4.13 the label stays while the pointer is anywhere on
// the phone, and Escape dismisses it.
function setupLargeContent(phone) {
  const tabs = $$('.pg-tab', phone);
  const viewer = document.createElement('div');
  viewer.className = 'pg-large-content';
  viewer.setAttribute('aria-hidden', 'true');
  viewer.hidden = true;
  phone.append(viewer);

  let enabled = false;
  const hide = () => { viewer.hidden = true; };
  const show = tab => {
    if (!enabled) return;
    const label = document.createElement('span');
    label.textContent = $('.pg-tab-label', tab).textContent;
    viewer.replaceChildren($('.pg-tab-icon', tab).cloneNode(true), label);
    viewer.hidden = false;
  };

  tabs.forEach(tab => {
    tab.addEventListener('mouseenter', () => show(tab));
    tab.addEventListener('focus', () => show(tab));
    tab.addEventListener('blur', hide);
    tab.addEventListener('click', () => show(tab));
    tab.addEventListener('keydown', e => {
      if (!enabled || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      show(tab);
    });
  });
  phone.addEventListener('mouseleave', hide);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });

  return {
    enable(on) {
      if (on === enabled) return;
      enabled = on;
      if (!on) hide();
      // While the tabs are real buttons, the selected one says so to
      // assistive technology as well as to the eye.
      tabs.forEach(tab => {
        if (on) {
          tab.setAttribute('role', 'button');
          tab.setAttribute('tabindex', '0');
          if (tab.classList.contains('is-current')) tab.setAttribute('aria-current', 'true');
        } else {
          tab.removeAttribute('role');
          tab.removeAttribute('tabindex');
          tab.removeAttribute('aria-current');
        }
      });
    },
  };
}

// A scrollable box needs to be reachable by keyboard, but only while it can
// really be scrolled. Otherwise it is a tab stop that does nothing.
function setScrollRegion(el, on, label) {
  if (on) {
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', label);
    el.setAttribute('tabindex', '0');
  } else {
    el.removeAttribute('role');
    el.removeAttribute('aria-label');
    el.removeAttribute('tabindex');
  }
}

function setupScrollRegions() {
  if (!('ResizeObserver' in window)) return;

  $$('.scaling-table-container').forEach(box => {
    const label = $('caption', box).textContent.trim().replace(/\s+/g, ' ');
    const observer = new ResizeObserver(() => {
      setScrollRegion(box, box.scrollWidth > box.clientWidth + 1, label);
    });
    observer.observe(box);
    observer.observe($('table', box));
  });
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

// No behavior option here on purpose. The stylesheet sets smooth scrolling and
// turns it off for reduced motion, and passing one in script would override it.
function setupSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href.length < 2) return;

      const target = document.getElementById(href.slice(1));
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ block: 'start' });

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

    $('.search-highlight')?.scrollIntoView({ block: 'center' });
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

  btn.addEventListener('click', () => window.scrollTo({ top: 0 }));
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
