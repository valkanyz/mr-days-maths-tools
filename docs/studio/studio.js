'use strict';
const $ = (id) => document.getElementById(id),
  main = $('main'),
  tools = window.ToolIndex,
  keys = Object.keys(tools);
const params = new URLSearchParams(location.search);
const view = params.get('view') || 'plan';
const own = (obj, k) => typeof k === 'string' && Object.hasOwn(obj, k);
const selected = own(tools, params.get('tool')) ? params.get('tool') : 'statistics';
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const opts = (obj, sel) =>
  Object.entries(obj)
    .map(([k, v]) => `<option value="${esc(k)}" ${String(sel) === k ? 'selected' : ''}>${esc(v)}</option>`)
    .join('');
const list = Object.fromEntries(
  keys
    .slice()
    .sort((a, b) => tools[a][0].localeCompare(tools[b][0]))
    .map((k) => [k, tools[k][0]]),
);
const choices = (k) => opts(list, k);
const modes = {
  explore: 'Explore',
  demo: 'Demonstrate',
  teach: 'Teach',
  practice: 'Practise',
  check: 'Check',
  investigate: 'Investigate',
};
const toolLink = (k) => '../' + tools[k][1];
const go = (v, k = selected) => '?view=' + v + '&tool=' + k;
const link = (v, k, label, cls = 'btn') => `<a class="${cls}" href="${go(v, k)}">${label}</a>`;
const get = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem('mdmt:' + k)) ?? d;
  } catch {
    return d;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem('mdmt:' + k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
function contrast(v) {
  document.body.classList.toggle('contrast', v);
  $('contrast').setAttribute('aria-pressed', v);
}
contrast(get('contrast', false) === true);
$('contrast').onclick = () => {
  const v = !document.body.classList.contains('contrast');
  contrast(v);
  save('contrast', v);
};
document
  .querySelector(
    'nav a[href="?view=' +
      (['plan', 'browse', 'print', 'trial', 'quadratic'].includes(view) ? view : 'plan') +
      '"]',
  )
  ?.setAttribute('aria-current', 'page');
const random = () => Math.floor(Math.random() * 999999) + 1;
const clamp = (v, max = 999999, min = 1) => Math.min(max, Math.max(min, Math.trunc(Number(v) || 0)));
const initSeed = clamp(params.get('seed') || random()),
  initLevel = clamp(params.get('level') ?? 1, 2, 0);
const settings = (seed, level) =>
  `<label>Difficulty<select id="difficulty">${opts(levels, level)}</select></label><label>Set number<input id="seed" class="short" type="number" min="1" max="999999" value="${seed}"></label>`;
function browse() {
  const filter = params.has('tool') ? content[selected].tags[0] : '';
  main.innerHTML = `<span class="tag">Western Australia · 2026</span><h1>Find a teaching sequence</h1><p>Suggested connections for planning. Some activities support prior learning or extension. Check the linked SCSA documents for assessed content and year requirements.</p>
 <div class="panel"><div class="controls"><label>Year or course<select id="course">${opts({ '': 'All years', 7: 'Year 7', 8: 'Year 8', 9: 'Year 9', 10: 'Year 10', ...courses }, filter.length === 3 ? filter[0] : filter)}</select></label>
 <label id="units">Unit<select id="unit">${opts({ '': 'All units', 1: 'Unit 1', 2: 'Unit 2', 3: 'Unit 3', 4: 'Unit 4' }, filter.length === 3 ? filter[1] : '')}</select></label>
 <label class="grow">Topic or skill<input type="search" id="find" placeholder="Try gradient, rate or distribution"></label><button id="clear">Clear</button></div><div class="split"><strong role="status" id="count"></strong><div id="sources" class="row"></div></div></div><div id="results" class="grid"></div>`;
  function render() {
    const course = $('course').value,
      senior = own(courses, course),
      unit = senior ? $('unit').value : '';
    $('units').hidden = !senior;
    const start = Object.keys(courses).indexOf(course) * 2 + 1;
    $('sources').innerHTML = (senior ? [start, start + 1] : [0])
      .map(
        (i, j) =>
          `<a href="${sources[i]}" target="_blank" rel="noopener">SCSA · ${i ? courses[course] + ' Year ' + (11 + j) : 'Years 7–10'} ↗</a>`,
      )
      .join(' ');
    let count = 0;
    $('results').innerHTML = keys
      .map((k) => {
        const data = content[k],
          matches = data.tags.filter((t) => t.startsWith(course + unit));
        if (
          !matches.length ||
          ![list[k], data.prior, data.prompt, data.extend, ...matches.map(topic)]
            .join(' ')
            .toLowerCase()
            .includes($('find').value.trim().toLowerCase())
        )
          return '';
        count++;
        return `<article class="tile"><span class="tag">${matches.map(topic).join(' · ')}</span><h2>${list[k]}</h2><p class="small">Before you start · ${data.prior}</p><p>${data.prompt}</p><div class="actions">${link('teach', k, '1 · Teach')}${link('investigate', k, '2 · Investigate')}${link('check', k, '3 · Check')}${link('plan', k, 'Build sequence', 'btn go')}<a href="${toolLink(k)}">Open tool ↗</a></div></article>`;
      })
      .join('');
    $('count').textContent = count
      ? count + ' matching ' + (count === 1 ? 'tool' : 'tools')
      : 'No matches. Try a broader term or clear the filters.';
  }
  $('course').onchange = () => {
    $('unit').value = '';
    render();
  };
  $('unit').onchange = $('find').oninput = render;
  $('clear').onclick = () => {
    $('course').value = $('unit').value = $('find').value = '';
    render();
  };
  render();
}
const presets = (k) =>
  Object.fromEntries(
    Object.entries(window.PresetIndex)
      .filter(([name, v]) => v[0] === k && name !== 'parabola')
      .map(([name, v]) => [name, v[3]]),
  );
function stage(k, mode, min, note = '', preset = '') {
  return { k, mode, min, note, preset: own(presets(k), preset) ? preset : '' };
}
const build = (k) => ({
  title: list[k] + ' · Guided lesson',
  seed: initSeed,
  level: initLevel,
  steps: [
    stage(k, 'teach', 5, 'Discuss the approach before showing the working.'),
    stage(k, 'investigate', 12, content[k].prompt),
    stage(k, 'practice', 6),
    stage(k, 'check', 3, 'Explain why one of the other answers is tempting.'),
  ],
});
const clean = (v, n = 100) => String(v || '').slice(0, n);
function validate(p) {
  if (!p || !Array.isArray(p.steps) || !p.steps.length || p.steps.length > 24) throw Error();
  const steps = p.steps.map((s) => {
    if (!own(tools, s.k) || !own(modes, s.mode)) throw Error();
    return stage(s.k, s.mode, clamp(s.min, 99), clean(s.note, 250), s.preset);
  });
  return { steps, title: clean(p.title) || 'My lesson', level: clamp(p.level, 2, 0), seed: clamp(p.seed) };
}
const encode = (p) => btoa(unescape(encodeURIComponent(JSON.stringify(p))));
const decode = (s) => validate(JSON.parse(decodeURIComponent(escape(atob(s)))));
function plan(p) {
  let saved = get('lessons', []);
  if (!Array.isArray(saved)) saved = [];
  main.innerHTML = `<span class="tag">Plan · Project · Revisit</span><h1>Lesson Studio</h1><p>Start with a guided sequence or mix activities. Each stage opens with its own repeatable set of questions.</p>
 <section class="panel"><div class="controls"><label class="grow">Start with a tool<select id="template">${choices(p.steps[0].k)}</select></label><button id="build">New sequence</button><label class="grow">On this device<select id="saved"></select></label><button id="load">Load</button><button id="remove">Delete</button></div>
 <div class="controls"><label class="grow">Lesson title<input maxlength="100" id="title" value="${esc(p.title)}"></label>${settings(p.seed, p.level)}</div></section>
 <section class="panel"><div class="split"><h2>Lesson stages</h2><strong id="minutes"></strong></div><div id="steps"></div>
 <div class="actions"><button id="add">+ Add stage</button><button id="save">Save on device</button><button id="share">Copy lesson link</button><button class="go" id="run">Start lesson →</button></div>
 <p class="small">Shared links include your title, prompts and question settings. Leave out names and private details. Choose an opening example where available. Other live tools use their current controls.</p>
 <div role="status" id="status" class="notice"></div><input aria-label="Lesson link" hidden id="url" readonly></section>
 <div class="grid">${[
   ['browse', 'WA curriculum', 'Find a starting point by year, course or unit.'],
   ['print', 'Printable practice', 'Make mixed starters, exit tickets and worked keys.'],
   ['quadratic', 'Linked quadratics', 'Connect a graph, its equation, gradient and table.'],
 ]
   .map(([v, h, d]) => `<article class="tile"><h3>${link(v, p.steps[0].k, h, '')}</h3><p>${d}</p></article>`)
   .join('')}</div>`;
  function status(s) {
    $('status').textContent = s;
  }
  function library(i = 0) {
    $('saved').innerHTML = saved.length
      ? opts(
          saved.map((x) => x.title),
          i,
        )
      : '<option>No saved lessons</option>';
    $('load').disabled = $('remove').disabled = !saved.length;
  }
  function read() {
    p.title = $('title').value.trim() || 'My lesson';
    p.seed = clamp($('seed').value);
    p.level = +$('difficulty').value;
    $('seed').value = p.seed;
  }
  function total() {
    $('minutes').textContent = p.steps.reduce((s, x) => s + x.min, 0) + ' minutes';
  }
  function render(focus) {
    $('steps').innerHTML = p.steps
      .map(
        (
          { k, mode, min, note, preset },
          i,
        ) => `<div class="stageRow"><div class="controls"><strong>${i + 1}</strong><label class="grow">Tool<select data-field="k">${choices(k)}</select></label><label>Activity<select data-field="mode">${opts(modes, mode)}</select></label><label>Minutes<input type="number" min="1" max="99" value="${min}" data-field="min"></label>
 <label class="grow">Prompt<input data-field="note" maxlength="250" value="${esc(note)}"></label>
 <button aria-label="Move stage ${i + 1} earlier" data-change="-1" ${!i ? 'disabled' : ''}>↑</button><button aria-label="Move stage ${i + 1} later" data-change="1" ${i === p.steps.length - 1 ? 'disabled' : ''}>↓</button><button aria-label="Remove stage ${i + 1}" data-change="0" ${p.steps.length === 1 ? 'disabled' : ''}>×</button></div><label class="preset" hidden>Opening example<select data-field="preset"></select></label></div>`,
      )
      .join('');
    [...$('steps').children].forEach((row, i) => {
      const choice = row.querySelector('[data-field=preset]');
      function updatePreset() {
        const { k, mode, preset } = p.steps[i],
          available = presets(k);
        choice.parentElement.hidden =
          !Object.keys(available).length ||
          !['demo', 'explore', 'investigate'].includes(mode) ||
          (mode === 'investigate' && k === 'statistics');
        choice.innerHTML = opts({ '': 'Use current settings', ...available }, preset);
      }
      updatePreset();
      row.querySelectorAll('[data-field]').forEach(
        (el) =>
          (el.oninput = () => {
            const field = el.dataset.field;
            if (field === 'k' && p.steps[i].note === content[p.steps[i].k].prompt) {
              p.steps[i].note = '';
              row.querySelector('[data-field=note]').value = '';
            }
            p.steps[i][field] = field === 'min' ? clamp(el.value, 99) : el.value;
            if (field === 'k') p.steps[i].preset = '';
            if (['k', 'mode'].includes(field)) updatePreset();
            total();
          }),
      );
      row.querySelector('input[type=number]').onchange = (e) => (e.target.value = p.steps[i].min);
      row.querySelectorAll('button').forEach(
        (b) =>
          (b.onclick = () => {
            const j = i + Number(b.dataset.change);
            if (j === i) p.steps.splice(i, 1);
            else [p.steps[i], p.steps[j]] = [p.steps[j], p.steps[i]];
            render(Math.min(j, p.steps.length - 1));
          }),
      );
    });
    total();
    $('add').disabled = p.steps.length >= 24;
    if (focus != null) $('steps').children[focus]?.querySelector('select').focus();
  }
  library();
  render();
  $('build').onclick = () => plan(build($('template').value));
  $('add').onclick = () => {
    p.steps.push(stage(p.steps.at(-1).k, 'explore', 5));
    render(p.steps.length - 1);
  };
  $('save').onclick = () => {
    read();
    saved.unshift(structuredClone(p));
    if (save('lessons', saved)) {
      library();
      status('Saved a new copy on this device.');
    } else {
      saved.shift();
      status('Storage unavailable. Use Copy lesson link to keep this sequence.');
    }
  };
  $('remove').onclick = () => {
    if (confirm('Delete this saved copy from this device?')) {
      saved.splice(+$('saved').value, 1);
      status(save('lessons', saved) ? 'Deleted.' : 'Storage unavailable.');
      library();
    }
  };
  $('load').onclick = () => plan(validate(saved[+$('saved').value]));
  $('share').onclick = async () => {
    read();
    const url = location.origin + location.pathname + '?view=plan#lesson=' + encode(p);
    try {
      await navigator.clipboard.writeText(url);
      status('Lesson link copied.');
    } catch {
      $('url').hidden = false;
      $('url').value = url;
      $('url').select();
      status('Copy the selected link.');
    }
  };
  $('run').onclick = () => {
    read();
    run(p, 0);
  };
}
let tick;
function run(p, i) {
  clearInterval(tick);
  const s = p.steps[i];
  let seconds = s.min * 60;
  main.innerHTML = `<div class="split"><span class="tag">${esc(p.title)} · ${i + 1} / ${p.steps.length}</span><div class="actions"><button id="edit">Edit lesson</button><output id="clock" aria-live="off"></output><button id="time">Start timer</button><button id="back" ${i ? '' : 'disabled'}>Previous</button><button class="go" id="forward">${i === p.steps.length - 1 ? 'Finish' : 'Next →'}</button></div></div>
 <h1>${modes[s.mode]} · ${list[s.k]}</h1>${s.note && s.note !== content[s.k].prompt ? '<p class="notice">' + esc(s.note) + '</p>' : ''}<div id="activity"></div>`;
  function clock() {
    $('clock').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }
  clock();
  $('time').onclick = () => {
    if (tick) {
      clearInterval(tick);
      tick = null;
      $('time').textContent = 'Resume';
      return;
    }
    const end = Date.now() + seconds * 1000;
    $('time').textContent = 'Pause';
    tick = setInterval(() => {
      seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      clock();
      if (!seconds) {
        clearInterval(tick);
        tick = null;
        $('time').disabled = true;
        $('time').textContent = 'Time is up';
      }
    }, 250);
  };
  tick = null;
  $('edit').onclick = () => {
    clearInterval(tick);
    plan(p);
  };
  $('forward').onclick = () => {
    if (i + 1 < p.steps.length) run(p, i + 1);
    else {
      $('edit').click();
      $('status').textContent = 'Lesson complete.';
    }
  };
  $('back').onclick = () => run(p, i - 1);
  activity(s.k, s.mode, 1 + ((p.seed - 1 + i * 43) % 999999), p.level, s.preset);
  main.focus();
  scrollTo(0, 0);
}
function standalone(k, mode) {
  main.innerHTML = `<div class="split"><h1>${list[k]}</h1><label>Change tool<select id="switch">${choices(k)}</select></label></div><div class="tabs">${Object.entries(
    modes,
  )
    .map(([id, name]) => `<a href="${go(id, k)}" ${mode === id ? 'aria-current="page"' : ''}>${name}</a>`)
    .join('')}</div><div id="activity"></div>
 <div class="actions"><a class="btn" href="${toolLink(k)}">Open full tool</a>${link('plan', k, 'Build a lesson')}${link('print', k, 'Print practice')}${k === 'functions' ? link('quadratic', k, 'Linked quadratics', 'btn go') : ''}</div>`;
  $('switch').onchange = () => location.assign(go(mode, $('switch').value));
  activity(k, mode, initSeed, initLevel);
}
function activity(k, mode, seed, level, preset = '') {
  const target = $('activity'),
    data = content[k];
  const url = new URL(toolLink(k), location.href);
  if (own(presets(k), preset) && !(mode === 'investigate' && k === 'statistics'))
    url.searchParams.set('start', preset);
  const frame = `<iframe id="live" title="Interactive ${list[k]}" src="${esc(url.href)}"></iframe>`;
  if (['explore', 'demo'].includes(mode)) {
    target.innerHTML = `<p class="notice">${mode === 'demo' ? 'Ask for predictions first. ' : ''}${data.prompt}</p>${frame}`;
    if (mode === 'demo')
      $('live').onload = () => {
        const doc = $('live').contentDocument;
        if (!doc) return;
        const present = doc.getElementById('uxPresent');
        if (present?.getAttribute('aria-pressed') !== 'true') present?.click();
        const reveal = doc.getElementById('uxReveal');
        if (!reveal?.hidden && reveal?.getAttribute('aria-pressed') === 'true') reveal.click();
      };
    return;
  }
  if (mode === 'investigate') {
    const stats = k === 'statistics';
    target.innerHTML = `<section class="panel"><span class="tag">01 · Predict</span><h2>${data.prompt}</h2>
 ${stats ? '<p class="math">4, 5, 5, 6, 7, 7, 8, 9, 10, 12, 18</p><p>Predict the changes in the mean, median and IQR.</p>' : ''}
 <label>My prediction and reason<textarea id="predict" placeholder="I think … because …"></textarea></label>
 <p class="small">Your prediction stays on this page and disappears when you leave.</p>
 <button class="go" id="commit" disabled>Commit prediction and explore</button></section><div id="experiment"></div>`;
    $('predict').oninput = () => ($('commit').disabled = !$('predict').value.trim());
    $('commit').onclick = () => {
      $('predict').readOnly = true;
      $('commit').disabled = true;
      $('commit').textContent = 'Prediction recorded';
      $('experiment').innerHTML =
        `<section class="panel"><span class="tag">02 · Test</span><h2 tabindex="-1" id="test">Compare two cases</h2>
 ${stats ? '<div class="actions"><button id="before">Maximum 18</button><button id="after">Maximum 40</button><button id="transfer">New data</button></div><div id="summary" aria-live="polite"></div><details><summary>Explain the original change</summary><p>The total rises by 22 across 11 observations, so the mean rises by 2. The middle and quartile positions keep their values. With the median excluded from both halves, Q₁ = 5 and Q₃ = 10.</p></details>' : '<p>Record the starting values. Change one thing and compare. Try a boundary case that could disprove your prediction.</p>'}
 ${frame}</section><section class="panel"><span class="tag">03 · Explain</span><label>What evidence supports or changes your prediction?<textarea></textarea></label><h3>Take it further</h3><p>${data.extend}</p></section>`;
      $('test').focus();
      if (stats) {
        let vals;
        function sync() {
          const doc = $('live').contentDocument,
            m = doc?.getElementById('mode');
          if (!m) return;
          m.value = 'one';
          m.dispatchEvent(new Event('change', { bubbles: true }));
          const input = doc.getElementById('data');
          if (input) {
            input.value = vals.join(', ');
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
        function show(max) {
          vals = max ? [4, 5, 5, 6, 7, 7, 8, 9, 10, 12, max] : [2, 3, 5, 7, 8, 9, 15];
          const mean = vals.reduce((a, b) => a + b) / vals.length;
          $('summary').innerHTML =
            `<p>${vals.join(', ')}</p><p class="math">Mean ${mean.toFixed(3)} · Median 7 · IQR ${max ? 5 : 6}</p>${max ? '' : '<p>Predict the effect of replacing 15 with 29. Edit the data to check.</p><details><summary>Check your reasoning</summary>The mean increases by 14 ÷ 7 = 2. The median and IQR stay fixed.</details>'}`;
          sync();
        }
        $('live').onload = sync;
        $('before').onclick = () => show(18);
        $('after').onclick = () => show(40);
        $('transfer').onclick = () => show(0);
        show(18);
      }
    };
    return;
  }
  let index = 0,
    attempted = 0,
    correct = 0,
    previous = '';
  target.innerHTML = `<div class="controls">${settings(seed, level)}<button id="restart">Start set</button><span class="small" id="score"></span></div><section id="task" class="panel"></section>`;
  function draw() {
    let q = question(k, seed + index, level);
    while (q.prompt === previous) {
      index++;
      q = question(k, seed + index, level);
    }
    previous = q.prompt;
    const teach = mode === 'teach',
      mc = mode === 'check';
    let answered = false;
    $('task').innerHTML =
      `<span class="tag">${modes[mode]} · ${levels[level]}</span><p class="small">Recall · ${data.prior}</p>
 <p class="question" id="prompt">${q.prompt}</p>
 ${teach ? '' : mc ? '<div class="row choices">' + q.choices.map((v, i) => '<button data-choice="' + i + '">' + numberText(v) + '</button>').join('') + '</div>' : `<form id="mark"><div class="controls"><label class="grow">Answer<input id="response" required autocomplete="off" placeholder="Number or fraction"></label><button class="go">Check answer</button></div><p class="small">Use a number without units or a fraction such as 3/4. For recurring decimals, round to four decimal places.</p></form>`}
 <div role="status" id="feedback"></div><div id="working" aria-live="polite"></div><div class="actions"><button id="hint" class="primary">${teach ? 'Reveal first step' : 'Hint'}</button><button id="next">Next example →</button></div>`;
    function mark(v) {
      const [pass, msg] = assess(q, v);
      if (!answered) {
        attempted++;
        if (pass) correct++;
        answered = true;
        $('score').textContent = correct + ' / ' + attempted + ' correct first time';
      }
      $('feedback').className = 'notice ' + (pass ? 'success' : 'error');
      $('feedback').textContent = pass ? msg : 'Try again. ' + msg;
      if (pass) {
        $('hint').hidden = true;
        document
          .querySelectorAll('#task input,#mark button,.choices button')
          .forEach((b) => (b.disabled = true));
      }
    }
    if (mc)
      document
        .querySelectorAll('[data-choice]')
        .forEach((b) => (b.onclick = () => mark(String(q.choices[b.dataset.choice]))));
    if ($('mark'))
      $('mark').onsubmit = (e) => {
        e.preventDefault();
        mark($('response').value);
      };
    const steps = [q.hint, q.work, 'Answer · ' + numberText(q.answer)],
      buttons = ['Show working', 'Show answer', 'Hide steps'];
    let pos = 0;
    $('hint').onclick = () => {
      if (pos === 3) {
        drawSame();
        return;
      }
      $('working').insertAdjacentHTML('beforeend', '<p class="step">' + esc(steps[pos]) + '</p>');
      $('hint').textContent = buttons[pos++];
    };
    function drawSame() {
      $('working').replaceChildren();
      pos = 0;
      $('hint').textContent = 'Reveal first step';
    }
    $('next').onclick = () => {
      index++;
      draw();
      $('response')?.focus();
    };
  }
  $('restart').onclick = () => {
    index = correct = attempted = 0;
    previous = '';
    $('score').textContent = '';
    seed = clamp($('seed').value);
    $('seed').value = seed;
    level = +$('difficulty').value;
    draw();
  };
  draw();
}
function worksheet() {
  const mix = [selected];
  main.innerHTML = `<div class="noPrint"><span class="tag">Print · Edit · Reuse</span><h1>Make a worksheet</h1>
 <section class="panel"><div class="controls"><label class="grow">Topic<select id="topic">${choices(selected)}</select></label><button id="mix">Add another topic</button><label>Format<select id="format">${opts({ practice: 'Practice', retrieval: 'Six-question retrieval', ticket: 'Exit ticket', mc: 'Multiple choice' }, 'practice')}</select></label></div>
 <div id="mixes" class="actions"></div><div class="controls">${settings(initSeed, initLevel)}<label>Questions<input id="count" class="short" type="number" min="1" max="24" value="6"></label><button id="generate" class="primary">Generate</button><button id="shuffle">New set</button></div>
 <p class="small">Select the text below to edit before printing. Regenerating replaces your edits. Update the answer key if you change the mathematics.</p><div class="actions"><button class="go" id="student">Print student sheet</button><button id="teacher">Print key</button><button id="both">Print both</button><button id="download">Save editable copy</button><a href="../geometry-maker/">Make a diagram ↗</a></div><div role="status" id="status"></div></section></div><div id="pages"></div>`;
  function generate() {
    const format = $('format').value,
      mc = format === 'mc',
      ticket = format === 'ticket',
      seed = clamp($('seed').value),
      level = +$('difficulty').value;
    $('seed').value = seed;
    $('count').disabled = ticket || format === 'retrieval';
    const count = ticket ? 3 : format === 'retrieval' ? 6 : clamp($('count').value, 24);
    $('count').value = count;
    const used = new Set();
    let prompts = '',
      answers = '',
      duplicates = 0;
    for (let i = 0; i < count; i++) {
      const key = mix[i % mix.length];
      let q;
      for (let j = 0; j < 120; j++) {
        q = question(key, seed + i * 43 + j * 113, level);
        if (!used.has(q.prompt)) break;
      }
      if (used.has(q.prompt)) duplicates++;
      used.add(q.prompt);
      prompts += `<li>${q.prompt}${mc ? '<p>' + q.choices.map((v, j) => 'ABCD'[j] + ') ' + numberText(v)).join('　 ') + '</p>' : '<div class="write"></div>'}</li>`;
      answers += `<li><strong>${mc ? 'ABCD'[q.choices.indexOf(q.answer)] + ' · ' : ''}${numberText(q.answer)}</strong> · ${q.work}<p class="small">${q.hint}</p></li>`;
    }
    $('status').textContent = duplicates
      ? 'This set repeats ' + duplicates + ' prompt(s). Add topics or reduce the count for more variety.'
      : '';
    const line = `<p class="small">${mix.map((k) => list[k]).join(' · ')} / ${levels[level]} / Set ${seed}</p>`;
    $('pages').innerHTML =
      `<section class="paper ${ticket ? 'ticket' : ''}" contenteditable="plaintext-only" aria-label="Editable student sheet" id="questions"><h2>${$('format').selectedOptions[0].textContent}</h2>${line}<p>Name ____________________　 Date ____________</p><ol>${prompts}</ol>${ticket ? '<p>What would you still like to ask?</p><div class="write"></div>' : ''}</section>
 <section class="paper" contenteditable="plaintext-only" aria-label="Editable worked key" id="answers"><h2>Worked answers</h2>${line}<ol>${answers}</ol></section>`;
  }
  function chips() {
    $('mixes').innerHTML = mix
      .slice(1)
      .map((k, i) => `<button data-index="${i + 1}">Remove ${list[k]} ×</button>`)
      .join('');
    $('mixes')
      .querySelectorAll('button')
      .forEach(
        (b) =>
          (b.onclick = () => {
            mix.splice(+b.dataset.index, 1);
            chips();
          }),
      );
    generate();
  }
  $('topic').onchange = () => {
    mix[0] = $('topic').value;
    chips();
  };
  $('mix').onclick = () => {
    const key = keys
      .slice(keys.indexOf(mix[0]) + 1)
      .concat(keys)
      .find((k) => !mix.includes(k));
    if (key) {
      mix.push(mix[0]);
      $('topic').value = key;
      mix[0] = key;
      chips();
      $('topic').focus();
    }
  };
  $('format').onchange = $('generate').onclick = generate;
  $('shuffle').onclick = () => {
    $('seed').value = random();
    generate();
  };
  for (const [id, cls] of Object.entries({ student: 'printQuestions', teacher: 'printAnswers', both: '' }))
    $(id).onclick = () => {
      if (cls) document.body.classList.add(cls);
      window.print();
      if (cls) document.body.classList.remove(cls);
    };
  $('download').onclick = () => {
    const a = document.createElement('a'),
      html =
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>Practice</title><style>body{max-width:880px;margin:auto;font:18px/1.6 system-ui}li{break-inside:avoid}.write{height:55px;border-bottom:1px dotted grey}#answers{break-before:page}.ticket h2{background:#f8c5ff}</style><body>' +
        $('pages').innerHTML +
        '</body></html>';
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = 'Maths-practice.html';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  generate();
}
function trial() {
  main.innerHTML = `<span class="tag">Field testing · Teacher guide</span><h1>Run a classroom trial</h1><p>Try the following in a lesson. Record anonymous totals only. Nothing is sent to the site.</p>
 <section class="panel"><h2>Before the lesson</h2><p>Choose a year group and one learning intention. Give a short question before teaching. Set aside an unfamiliar example of the same skill for the exit ticket.</p>
 <ol><li>Ask a colleague to find “quadratic graphs” and open the correct example unaided. Time the search.</li><li>Project the statistics investigation. Ask pupils at the back to read the quartiles, predict a change and justify it before revealing the result.</li><li>Try the same task on a phone, with keyboard only and with a screen reader. Check that a network edge weight is available without relying on colour.</li><li>Ask pupils to correct a misconception using feedback. Give the unfamiliar example independently and repeat it next lesson.</li></ol>
 <p>Suggested goals for each group include finding the activity within 30 seconds, no blocked participants, readable diagrams and more correct explanations on the transfer question. Review every wrong key immediately. Repeat with different classes before drawing conclusions.</p>
 <label>Anonymous notes<textarea id="notes" rows="8">Device and room
Time to first example
Number participating
Correct explanations before / after / next lesson
Barriers or misleading feedback
Change to try next</textarea></label>
 <button id="saveNotes">Download observations</button></section>`;
  $('saveNotes').onclick = () => {
    const a = document.createElement('a');
    a.download = 'classroom-observations.txt';
    a.href = URL.createObjectURL(new Blob([$('notes').value], { type: 'text/plain' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
}
if (own(modes, view)) standalone(selected, view);
else if (view === 'browse') browse();
else if (view === 'print') worksheet();
else if (view === 'quadratic') quadratic();
else if (view === 'trial') trial();
else if (location.hash.startsWith('#lesson=')) {
  try {
    plan(decode(location.hash.slice(8)));
  } catch {
    plan(build(selected));
    $('status').textContent = 'This link could not be read. A new lesson has been opened.';
  }
} else plan(build(selected));
document.title = (document.querySelector('h1')?.textContent || 'Lesson Studio') + ' · Mr Day’s Maths Tools';
