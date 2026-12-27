'use strict';
function quadratic() {
  main.innerHTML = `<span class="tag">Function Lab · Linked representations</span><h1>One parabola, five views</h1>
 <p>Predict what will move when you change h. Vary one control at a time, then select a point in the table or on the curve.</p>
 <section class="panel"><div class="controls">
 <label>Stretch a<select id="qa">${opts(Object.fromEntries([-3, -2, -1, 1, 2, 3].map((x) => [x, x])), 1)}</select></label>
 <label class="grow">Horizontal shift h <output id="oh"></output><input id="qh" type="range" min="-5" max="5" value="1"></label>
 <label class="grow">Vertical shift k <output id="ok"></output><input id="qk" type="range" min="-9" max="9" value="-4"></label>
 <label>Point x<input class="short" id="qx" type="number" min="-12" max="12" step=".25" value="2"></label>
 <label class="check"><input id="tangent" type="checkbox" checked>Tangent</label><button id="reset">Reset</button></div></section>
 <div class="grid"><div class="panel"><span class="tag">Graph · select x</span><svg id="graph" role="img" viewBox="0 0 520 450"></svg><p id="caption"></p><div class="actions"><button id="less">← x − 0.25</button><button id="more">x + 0.25 →</button></div></div>
 <div class="panel"><div id="algebra" aria-live="polite"></div><h3>Table of values</h3><table><thead><tr><th>x</th><th>f(x)</th><th>Gradient</th></tr></thead><tbody id="values"></tbody></table></div></div>
 <div class="actions">${link('investigate', 'functions', 'Investigate')}${link('practice', 'functions', 'Practise')}<a href="../labs/?start=quadratic#functions">Open Function Lab ↗</a></div>`;
  const fmt = (x) => String(+x.toFixed(4)).replace('-', '−');
  const coef = (x) => (x === 1 ? '' : x === -1 ? '−' : fmt(x));
  const term = (x, s = '') =>
    !x ? '' : (x < 0 ? ' − ' : ' + ') + (s ? coef(Math.abs(x)) : fmt(Math.abs(x))) + s;
  const factor = (x) => (x ? '(x' + term(-x) + ')' : 'x');
  function move(x) {
    $('qx').value = Math.min(12, Math.max(-12, Math.round(x * 4) / 4));
    draw();
  }
  function draw() {
    const a = +$('qa').value,
      h = +$('qh').value,
      k = +$('qk').value,
      x = +$('qx').value;
    const f = (t) => a * (t - h) ** 2 + k,
      g = (t) => 2 * a * (t - h),
      y = f(x),
      s = g(x),
      r = -k / a;
    $('oh').value = h;
    $('ok').value = k;
    const left = h - Math.sqrt(r),
      right = h + Math.sqrt(r),
      exact = Math.abs(Math.round(Math.sqrt(r)) ** 2 - r) < 1e-12;
    const roots =
      r < 0
        ? 'No real roots'
        : r === 0
          ? 'Repeated root at ' + fmt(h)
          : 'Roots ' + (exact ? '' : '≈ ') + fmt(left) + ' and ' + fmt(right);
    const fact =
      r < 0
        ? 'No real linear factors'
        : r === 0
          ? coef(a) + factor(h) + '²'
          : exact
            ? coef(a) + factor(left) + factor(right)
            : '≈ ' + coef(a) + factor(left) + factor(right);
    const tangent = s ? coef(s) + 'x' + term(y - s * x) : fmt(y);
    const expanded = coef(a) + 'x²' + term(-2 * a * h, 'x') + term(a * h * h + k);
    $('algebra').innerHTML =
      `<span class="tag">Vertex form</span><p class="math">f(x) = ${coef(a)}${factor(h)}²${term(k)}</p><span class="tag">Expanded · Factorised over ℝ</span><p class="math">${expanded}<br>${fact}</p>
 <p>Vertex (${fmt(h)}, ${fmt(k)}) · axis x = ${fmt(h)}<br>${roots}</p><span class="tag">Rate of change</span><p>f′(x) = ${coef(2 * a)}x${term(-2 * a * h)}<br>${$('tangent').checked ? 'Tangent y = ' + tangent : ''}</p>`;
    const vals = [...new Set([h - 2, h - 1, h, h + 1, h + 2, x])].sort((a, b) => a - b);
    $('values').innerHTML = vals
      .map(
        (t) =>
          `<tr class="${t === x ? 'active' : ''}"><td><button data-x="${t}" aria-pressed="${t === x}">${fmt(t)}</button></td><td>${fmt(f(t))}</td><td>${fmt(g(t))}</td></tr>`,
      )
      .join('');
    $('values')
      .querySelectorAll('button')
      .forEach(
        (b) =>
          (b.onclick = () => {
            move(+b.dataset.x);
            $('values').querySelector('[aria-pressed=true]').focus();
          }),
      );
    const graph = $('graph'),
      xmin = Math.min(-1, h - 5, x - 1),
      xmax = Math.max(1, h + 5, x + 1),
      top = Math.max(3, k + 3, k + 5 * a, y + 3),
      bottom = Math.min(-3, k - 3, k + 5 * a, y - 3);
    const X = (t) => 48 + ((t - xmin) * 448) / (xmax - xmin),
      Y = (t) => 410 - ((t - bottom) * 390) / (top - bottom);
    const line = (x1, y1, x2, y2, stroke = '#dbd4e9', width = 1) =>
      `<path d="M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}" stroke="${stroke}" stroke-width="${width}"/>`;
    let svg = '<defs><clipPath id="plot"><rect x="48" y="20" width="448" height="390"/></clipPath></defs>';
    for (let t = Math.ceil(xmin); t <= xmax; t++)
      if (xmax - xmin <= 13 || t % 2 === 0)
        svg +=
          line(t, bottom, t, top) +
          `<text font-size="21" x="${X(t)}" y="437" text-anchor="middle">${t}</text>`;
    const step = [1, 2, 5, 10, 20, 50, 100, 200].find((i) => (top - bottom) / i < 10);
    for (let t = Math.ceil(bottom / step) * step; t <= top; t += step)
      svg +=
        line(xmin, t, xmax, t) + `<text font-size="18" text-anchor="end" x="43" y="${Y(t) + 6}">${t}</text>`;
    svg +=
      line(xmin, 0, xmax, 0, '#534067', 2) +
      line(0, bottom, 0, top, '#534067', 2) +
      '<g clip-path="url(#plot)">';
    svg += `<path d="M${X(xmin)} ${Y(f(xmin))} Q${X((xmin + xmax) / 2)} ${Y(f(xmin) + (g(xmin) * (xmax - xmin)) / 2)} ${X(xmax)} ${Y(f(xmax))}" fill="none" stroke="#6030a1" stroke-width="5"/>`;
    if ($('tangent').checked) svg += line(xmin, y + s * (xmin - x), xmax, y + s * (xmax - x), '#ad430b', 3);
    if (r >= 0)
      for (const t of new Set([left, right]))
        svg += `<rect x="${X(t) - 5}" y="${Y(0) - 5}" width="10" height="10" fill="#25183b"/>`;
    svg += `<circle cx="${X(x)}" cy="${Y(y)}" r="9" fill="#14695f" stroke="white" stroke-width="2"/></g><text x="500" y="${Y(0) + 5}" font-size="19">x</text><text x="${X(0) + 3}" y="16" font-size="19">y</text>`;
    graph.innerHTML = svg;
    graph.onclick = (e) => {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(graph.getScreenCTM().inverse());
      move(xmin + ((p.x - 48) * (xmax - xmin)) / 448);
    };
    $('caption').textContent =
      'Point (' +
      fmt(x) +
      ', ' +
      fmt(y) +
      ') · gradient ' +
      fmt(s) +
      '. Squares mark real roots. Axes rescale to fit.';
    graph.setAttribute('aria-label', expanded + '. ' + roots + '. ' + $('caption').textContent);
    $('less').disabled = x <= -12;
    $('more').disabled = x >= 12;
  }
  $('less').onclick = () => move(+$('qx').value - 0.25);
  $('more').onclick = () => move(+$('qx').value + 0.25);
  for (const id of ['qa', 'qh', 'qk', 'tangent']) $(id).oninput = draw;
  $('qx').onchange = (e) => move(+e.target.value);
  $('reset').onclick = () => {
    $('qa').value = 1;
    $('qh').value = 1;
    $('qk').value = -4;
    $('tangent').checked = true;
    move(2);
  };
  draw();
}
