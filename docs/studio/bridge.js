/* Shared launcher, teacher controls and comparison board. No remote services. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id),
    one = (s) => document.querySelector(s),
    body = document.body;
  const folder = new URL('.', document.currentScript.src),
    root = new URL('../', folder);
  const tools = window.ToolIndex;
  const key = () =>
    location.hash.slice(1) ||
    location.pathname
      .replace(/index\.html$/, '')
      .split('/')
      .filter(Boolean)
      .at(-1);
  const studio = (mode, k = key()) =>
    folder.href + '?view=' + mode + (Object.hasOwn(tools, k) ? '&tool=' + encodeURIComponent(k) : '');
  const make = (name, cls, text) => {
    const e = document.createElement(name);
    e.className = cls;
    e.textContent = text || '';
    return e;
  };
  const link = (label, url, cls = 'st-link') => {
    const a = make('a', cls, label);
    a.href = url;
    return a;
  };
  const btn = (label, fn, cls = '') => {
    const b = make('button', cls, label);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const config = window.PresetIndex;
  function home() {
    const h = one('h1'),
      strip = make('div', 'st-strip'),
      nav = make('nav', '');
    nav.setAttribute('aria-label', 'Teaching resources');
    h.before(strip);
    strip.append(h, nav);
    nav.append(
      link('Lesson Studio', studio('plan')),
      link('Curriculum', studio('browse')),
      link('Worksheets', studio('print')),
    );
    const cards = Array.from(document.querySelectorAll('a.card'));
    const icons = [
      '<circle cx="35" cy="26" r="18"/><path d="M35 12V26L46 31M30 4h10"/>',
      '<path d="M8 43H75 M14 43V6 M18 10Q42 73 67 10"/>',
      '<path d="M12 40L30 9 69 40Z M26 40V32H34V40 M30 9V40" />',
      '<rect x="20" y="6" width="43" height="40" rx="7"/><path stroke-width="6" stroke-linecap="round" d="M31 16h.2 M52 16h.2 M42 26h.2 M31 36h.2 M52 36h.2"/>',
      '<path d="M8 45H73 M15 45V29H27V45 M33 45V11H45V45 M51 45V20H63V45"/>',
      '<path d="M22 6H13V45H22M60 6H69V45H60M26 18H35M46 18H55M26 33H35M46 33H55"/>',
      '<path d="M14 12L42 39 66 12 14 12 M42 39V10"/><g fill="#16776c"><circle cx="14" cy="12" r="5"/><circle cx="66" cy="12" r="5"/><circle cx="42" cy="39" r="5"/></g>',
      '<circle cx="40" cy="26" r="21"/><circle cx="40" cy="26" r="13"/><circle cx="40" cy="26" r="5" fill="#16776c"/>',
      '<path d="M15 45Q15 8 66 7Q65 48 15 45L53 17M36 29V16M36 29H51"/>',
    ];
    const sections = [...document.querySelectorAll('main>section')];
    for (const card of cards) {
      const i = sections.indexOf(card.closest('section')),
        slug = card.getAttribute('href').replace(/\/$/, '').split(/[/#]/).at(-1);
      let art = icons[i - 1] || icons[0];
      if (i === 1)
        art =
          '<rect x="5" y="14" width="70" height="24" rx="3"/><path fill="#ccb4ea" d="M5 14H47V38H5Z"/><path d="M19 14V38 M33 14V38 M61 14V38"/>';
      if (['functions', 'calculus', 'integration'].includes(slug)) art = icons[1];
      if (['equation-balance', 'tiles'].includes(slug))
        art = '<path d="M40 8V44 M28 44H52 M10 14H70 M17 14L6 34H28Z M63 14L52 34H74Z"/>';
      if (slug === 'statistics')
        art =
          '<path d="M4 25H21M59 25H76M4 17V33M76 17V33"/><rect x="21" y="12" width="38" height="26"/><path d="M39 12V38"/>';
      if (slug === 'networks' || slug === 'projects') art = icons[6];
      if (slug === 'circles' || slug === 'trigonometry')
        art = '<circle cx="40" cy="26" r="21"/><path d="M40 26L54 10V26Z M14 26H67 M40 1V51"/>';
      const symbols = {
        'student-selector': 'A  B  C',
        percentages: '25%',
        ratios: '2 ∶ 3',
        numberline: '−1  0  1',
        decimals: '0.75',
        powers: '3² = 9',
        finance: '$ ↗',
        inequalities: 'x ≥ 2',
        patterns: '+3 →',
        binomial: '1  2  1',
        angles: '∠ 45°',
        nets: '▦',
        pythagoras: 'a² + b²',
        bearings: 'N ↗',
        timezones: 'UTC+8',
        journeys: '08∶25',
        capacity: '1 L',
        measurement: '1∶100',
        'coin-lab': 'H   T',
        venn: '◯◯',
        counting: 'ⁿCᵣ',
        distributions: 'μ ± σ',
        inference: 'x̄ ± E',
        complex: 'a + bi',
        vectors: '⟨x, y⟩',
        vectors3: 'i  j  k',
        transitions: 'A → B',
        bingo: '6 × 7',
        target: '24',
        risk: '⚄',
        pirate: '+10',
        cray: '÷ 4',
      };
      if (symbols[slug])
        art =
          '<rect x="2" y="6" width="76" height="40" rx="8" fill="#f0e6ff"/><text x="40" y="32" fill="#593488" text-anchor="middle" font-size="18" font-weight="700" stroke="none">' +
          symbols[slug] +
          '</text>';
      card.insertAdjacentHTML(
        'afterbegin',
        '<svg class="st-preview" aria-hidden="true" viewBox="0 0 80 52" stroke="#6e43a1" stroke-linejoin="round" stroke-width="2.5" fill="none">' +
          art +
          '</svg>',
      );
    }
    const area = make('div', 'st-shortcut');
    one('.ux-topic-filters').after(area);
    function update() {
      area.replaceChildren();
      const text = $('search').value.toLowerCase().trim();
      const found = Object.keys(config).find((word) => text.includes(word));
      if (!found) return;
      const [slug, , , label] = config[found],
        path = tools[slug][1],
        card = cards.find((a) => a.getAttribute('href') === path);
      if (!card || card.hidden) return;
      const url = new URL(path, root);
      url.searchParams.set('start', found);
      area.append(
        link('Open ' + label + ' →', url.href),
        make('span', '', 'Or choose a card to resume your last example.'),
      );
    }
    $('search').addEventListener('input', update);
    $('course').addEventListener('change', update);
    one('main').addEventListener('click', () => queueMicrotask(update));
    update();
  }
  if (one('.cards') && $('search')) {
    home();
    return;
  }
  const start = new URL(location).searchParams.get('start');
  if (Object.hasOwn(config, start)) {
    const [slug, id, v] = config[start],
      el = $(id);
    if (slug === key() && el) {
      el.value = v;
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
  const bar = one('.ux-toolbar'),
    embedded = window !== window.top;
  if (embedded) body.classList.add('st-embedded');
  const host = bar || make('div', 'st-shelf');
  if (!bar) body.prepend(host);
  const panel = make('dialog', 'st-panel'),
    board = make('dialog', 'st-board');
  panel.setAttribute('aria-label', 'Lesson tools');
  board.setAttribute('aria-label', 'Diagram viewer');
  body.append(panel, board);
  const graph = () =>
    one(
      '#viz svg:not(.ux-annotation),#diagram svg:not(.ux-annotation),#canvas svg,#board svg,#chart svg,svg#scale,#matrixOrderResult svg,.stage svg:not(.ux-annotation),main svg:not(.ux-annotation)',
    );
  let reference = null;
  function capture() {
    const source = graph();
    if (!source) return null;
    const copy = source.cloneNode(true);
    copy.querySelectorAll('[tabindex],[role=button],[role=slider]').forEach((node) => {
      node.removeAttribute('tabindex');
      node.removeAttribute('role');
    });
    const label = [$('formula')?.innerText || '', source.getAttribute('aria-label') || document.title]
      .join(' ')
      .trim();
    return { copy, label };
  }
  function zoom() {
    const now = capture();
    if (!now) return;
    panel.close();
    board.replaceChildren();
    const actions = make('div', 'st-actions'),
      panes = make('section', ''),
      views = [];
    let zoom = 1;
    function scale(v) {
      zoom = Math.max(1, Math.min(6, v));
      for (const { img, width } of views) img.style.width = Math.max(1, width) * zoom + 'px';
      pct.textContent = Math.round(100 * zoom) + '%';
    }
    const pct = make('output', '', '100%');
    actions.append(
      btn('Close', () => board.close(), 'st-primary'),
      btn('−', () => scale(zoom / 1.3)),
      pct,
      btn('+', () => scale(zoom * 1.3)),
      btn('Fit', () => scale(1)),
      btn('Pin current', () => {
        reference = now;
        board.close();
      }),
    );
    if (reference)
      actions.append(
        btn('Unpin', () => {
          reference = null;
          board.close();
          zoomReset();
        }),
      );
    function zoomReset() {
      setTimeout(() => openBoard(), 0);
    }
    const openBoard = () => host.querySelector('[data-zoom]')?.click();
    board.append(actions, panes);
    for (const [i, item] of (reference ? [reference, now] : [now]).entries()) {
      const box = make('article', ''),
        pan = make('div', 'st-pan'),
        img = item.copy.cloneNode(true);
      const ids = new Map([...img.querySelectorAll('[id]')].map((e) => [e.id, 'board' + i + '-' + e.id]));
      for (const e of [img, ...img.querySelectorAll('*')]) {
        if (ids.has(e.id)) e.id = ids.get(e.id);
        for (const attr of [...e.attributes])
          if (attr.value.includes('url(#'))
            e.setAttribute(
              attr.name,
              attr.value.replace(/url\(#([^)]+)\)/g, (m, id) =>
                ids.has(id) ? 'url(#' + ids.get(id) + ')' : m,
              ),
            );
      }
      img.style.minWidth = '0';
      img.style.removeProperty('height');
      img.style.removeProperty('width');
      const desc = make('details', '');
      desc.append(
        make('summary', '', 'Read labels as text'),
        make(
          'p',
          '',
          [...img.querySelectorAll('text')]
            .map((t) => t.textContent.trim())
            .filter(Boolean)
            .join(' · ') || item.label,
        ),
      );
      pan.tabIndex = 0;
      pan.setAttribute('aria-label', 'Diagram. Zoom with plus and minus, pan with arrows or drag.');
      pan.append(img);
      box.append(
        make('h2', '', reference && !i ? 'Pinned' : 'Current'),
        make('p', '', item.label),
        pan,
        desc,
      );
      panes.append(box);
      views.push({ img, pan });
      let origin = null;
      pan.onpointerdown = (e) => {
        if (e.pointerType === 'touch') return;
        e.preventDefault();
        pan.focus();
        pan.setPointerCapture(e.pointerId);
        origin = [e.clientX + pan.scrollLeft, e.clientY + pan.scrollTop];
      };
      pan.onpointermove = (e) => {
        if (origin) {
          pan.scrollLeft = origin[0] - e.clientX;
          pan.scrollTop = origin[1] - e.clientY;
        }
      };
      pan.onpointerup = pan.onpointercancel = () => (origin = null);
      let dist = 0;
      pan.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length === 2)
            dist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY,
            );
        },
        { passive: true },
      );
      pan.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches.length === 2 && dist) {
            e.preventDefault();
            const d = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY,
            );
            scale((zoom * d) / dist);
            dist = d;
          }
        },
        { passive: false },
      );
    }
    board.showModal();
    for (const item of views) item.width = item.pan.clientWidth;
    scale(innerWidth < 600 ? 2 : 1);
    board.onkeydown = (e) => {
      if (['+', '=', '-'].includes(e.key)) {
        e.preventDefault();
        scale(e.key === '-' ? zoom / 1.3 : zoom * 1.3);
      }
    };
  }
  function toggleContrast() {
    body.classList.toggle('st-contrast');
    try {
      localStorage.setItem('mdmt:contrast', body.classList.contains('st-contrast'));
    } catch {}
  }
  try {
    body.classList.toggle('st-contrast', localStorage.getItem('mdmt:contrast') === 'true');
  } catch {}
  const launch = btn('Lesson tools', open, 'st-link');
  launch.id = 'lessonTools';
  host.append(launch);
  const enlarge = btn('Zoom', zoom);
  enlarge.dataset.zoom = '1';
  host.append(enlarge);
  function open() {
    panel.replaceChildren(
      btn('Close', () => panel.close(), 'st-close'),
      make('h2', '', tools[key()]?.[0] || 'Classroom'),
    );
    const modes = make('div', 'st-actions');
    for (const [id, label] of [
      ['explore', 'Explore'],
      ['demo', 'Demonstrate'],
      ['teach', 'Teach'],
      ['practice', 'Practise'],
      ['check', 'Check'],
      ['investigate', 'Investigate'],
    ]) {
      modes.append(link(label, studio(id), id === 'teach' ? 'st-primary' : ''));
    }
    panel.append(
      modes,
      make('p', '', 'The studio opens a separate example. Your current controls stay saved on this device.'),
    );
    const opts = make('div', 'st-actions');
    opts.append(
      link('Lesson Studio', studio('plan'), ''),
      link('Worksheets', studio('print'), ''),
      link('Curriculum', studio('browse'), ''),
    );
    if (key() === 'functions') opts.append(link('Linked quadratics', studio('quadratic'), 'st-primary'));
    const contrast = btn('High contrast', () => {
      toggleContrast();
      contrast.setAttribute('aria-pressed', body.classList.contains('st-contrast'));
    });
    contrast.setAttribute('aria-pressed', body.classList.contains('st-contrast'));
    opts.append(contrast);
    if (graph())
      opts.append(
        btn('Zoom & compare', zoom),
        btn('Pin for comparison', () => {
          reference = capture();
          panel.close();
        }),
      );
    if ($('uxReset'))
      opts.append(
        btn('Reset activity', () => {
          panel.close();
          $('uxReset').click();
        }),
      );
    panel.append(
      opts,
      make(
        'p',
        '',
        'Keyboard shortcuts outside input fields — P presents, R reveals, Z enlarges a diagram. Use the arrow keys in presentation mode for steps. Pin a diagram, make a change and open Zoom to compare.',
      ),
    );
    panel.showModal();
  }
  if (embedded) {
    const previous = one('.ux-toolbar>a:first-child');
    if (previous) previous.target = '_top';
  }
  function refresh() {
    for (const el of document.querySelectorAll('#viz,.tableWrap,[aria-label="Outputs after each machine"]')) {
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) {
        el.tabIndex = 0;
        if (!el.hasAttribute('role')) el.setAttribute('role', 'group');
        if (!el.hasAttribute('aria-label'))
          el.setAttribute(
            'aria-label',
            el.matches('.tableWrap') ? 'Scrollable results table' : 'Scrollable diagram',
          );
      }
    }
    for (const svg of document.querySelectorAll('#viz svg[role="img"]:has([tabindex])'))
      svg.setAttribute('role', 'group');
    enlarge.hidden = !graph();
    const g = $('viz') || $('canvas');
    if (g) {
      const small = innerWidth <= 600;
      const wide =
        small &&
        [
          'networks',
          'statistics',
          'projects',
          'vectors3',
          'journeys',
          'trigonometry',
          'patterns',
          'angles',
          'circles',
          'measurement',
          'bearings',
          'capacity',
          'integration',
          'nets',
          'pythagoras',
          'area',
        ].includes(key()) &&
        !!g.querySelector('svg:not(.ux-annotation)');
      g.classList.toggle('st-scroll', wide);
      if (wide && !g.nextElementSibling?.classList.contains('st-pan-tip'))
        g.after(make('div', 'st-pan-tip', '↔ Swipe or use arrow keys to pan. Zoom opens the full diagram.'));
      if (wide && g.dataset.centered !== key()) {
        g.dataset.centered = key();
        requestAnimationFrame(() => (g.scrollLeft = (g.scrollWidth - g.clientWidth) / 2));
      }
      if (wide) {
        g.style.setProperty(
          '--st-width',
          key() === 'networks' ? '840px' : key() === 'projects' ? '1550px' : '700px',
        );
        g.tabIndex = 0;
        g.setAttribute('role', 'group');
        g.setAttribute('aria-label', 'Scrollable diagram. Use arrow keys or Zoom for a larger view.');
      }
    }
  }
  let refreshID;
  function queue() {
    if (!refreshID)
      refreshID = requestAnimationFrame(() => {
        refreshID = 0;
        refresh();
      });
  }
  new MutationObserver(queue).observe(one('main') || body, { subtree: true, childList: true });
  window.addEventListener('resize', queue);
  window.addEventListener('hashchange', queue);
  refresh();
  if ($('controls')?.closest('aside') && $('uxSettings')) {
    const sheet = btn('Done · return to diagram', () => {
      $('uxSettings').click();
      $('uxSettings').focus();
    });
    sheet.id = 'stSheet';
    $('controls').closest('aside').prepend(sheet);
    $('uxSettings').addEventListener('click', () =>
      body.classList.toggle('st-has-sheet', !body.classList.contains('ux-no-settings')),
    );
  }
  if ($('uxPresent')) {
    const floating = btn(
      'Show controls',
      () => {
        one('.ux-toolbar').hidden = false;
        floating.hidden = true;
      },
      'st-link st-float',
    );
    floating.hidden = true;
    body.append(floating);
    const collapse = btn('Minimise', () => {
      host.hidden = true;
      floating.hidden = false;
    });
    collapse.id = 'stMinimise';
    host.append(collapse);
    $('uxPresent').addEventListener('click', () => {
      host.hidden = false;
      floating.hidden = true;
    });
  }
  document.addEventListener('keydown', (e) => {
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.repeat ||
      one('dialog[open]') ||
      e.target.closest('input,textarea,select,[contenteditable=true]')
    )
      return;
    const map = { p: 'uxPresent', r: 'uxReveal' };
    if (body.classList.contains('ux-present'))
      Object.assign(map, { arrowright: 'uxNext', arrowleft: 'uxPrev' });
    if (e.key.toLowerCase() === 'z' && graph()) {
      zoom();
      return;
    }
    const id = map[e.key.toLowerCase()];
    if (id && $(id) && !$(id).hidden && !$(id).disabled) {
      e.preventDefault();
      $(id).click();
    }
  });
})();
if (document.getElementById('uxMode') && window === top) {
  const mode = document.getElementById('uxMode'),
    group = document.createElement('optgroup');
  group.label = 'Lesson Studio';
  for (const [id, label] of Object.entries({
    demo: 'Demonstrate',
    teach: 'Teach with an example',
    practice: 'Practise',
    check: 'Diagnostic check',
    investigate: 'Investigate',
  }))
    group.append(new Option(label, 'studio-' + id));
  mode.append(group);
  mode.addEventListener(
    'change',
    (e) => {
      if (mode.value.startsWith('studio-')) {
        e.stopImmediatePropagation();
        const action = mode.value.slice(7);
        mode.value = 'explore';
        location.assign('../studio/?view=' + action + '&tool=' + encodeURIComponent(location.hash.slice(1)));
      }
    },
    true,
  );
}
