const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict'),
  test = require('node:test');
const c = vm.createContext({ window: {} });
for (const name of ['tools', 'content', 'questions'])
  vm.runInContext(fs.readFileSync('docs/studio/' + name + '.js', 'utf8'), c);
const { tools, content, topics, topic, question, numberText, assess } = vm.runInContext(
  '({tools:window.ToolIndex,content,topics,topic,question,numberText,assess})',
  c,
);
test('Curriculum and content match all 56 tool routes', () => {
  assert.equal(Object.keys(tools).length, 56);
  assert.deepEqual(Object.keys(tools).sort(), Object.keys(content).sort());
  for (const k in tools) {
    const row = content[k];
    for (const prop of ['prompt', 'extend', 'prior']) assert.ok(row[prop].length > 10, k);
    for (const tag of row.tags) assert.doesNotMatch(topic(tag), /undefined/);
  }
  assert.match(topic('E34'), /Data collection/);
  assert.match(topic('E43'), /Loans/);
  assert.match(topic('S43'), /inference/);
});
test('33,600 generated items have usable keys, feedback, unique choices and repeatable seeds', () => {
  for (const k in tools)
    for (let i = 0; i < 200; i++)
      for (let level = 0; level < 3; level++) {
        const q = question(k, i * 7919, level),
          tag = k + ' ' + i + ' ' + level;
        assert.deepEqual(q, question(k, i * 7919, level));
        assert.equal(new Set(q.choices.map(numberText)).size, 4, tag);
        assert.equal(q.choices.filter((x) => assess(q, String(x))[0]).length, 1, tag);
        assert.equal(assess(q, numberText(q.answer))[0], true, tag);
        assert.equal(assess(q, String(q.wrong))[1], q.feedback, tag);
        assert.equal(assess(q, '0/0')[0], false, tag);
        assert.doesNotMatch(q.prompt + q.work, /undefined|NaN|Infinity/, tag);
      }
});
test('Independent numerical checks for all 56 generators at each level', () => {
  for (let level = 0; level < 3; level++)
    for (let i = 0; i < 100; i++) {
      const q = (k) => question(k, 137 * i, level);
      const [x, y] = q('class-timer').prompt.match(/\d+/g).map(Number);
      const z = x + y,
        t = y + z;
      const expected = [
        60 * x + y,
        x,
        x * y,
        100 * y * (1 - x / 100),
        x * y,
        y,
        Math.round((x + (y % 10) / 10 + 0.068) * 10) / 10,
        x * x * x,
        10000 * y * (1 + x / 100) ** 2,
        (z - y) ** 2 + x,
        (y * x + x - x) / y,
        x + y * (x + 1),
        y + x,
        Math.floor(x) + 1,
        Array.from({ length: z }, (_, j) => j).reduce((a, b) => a + b),
        (y * ((x + 1) ** 2 - (x - 1) ** 2)) / 2,
        (x * (x ** 2 + 0)) / 2,
        x + z + x + z,
        180 - z,
        x * y,
        6 * x ** 2,
        Math.hypot(3 * x, 4 * x),
        2 * x * Math.sin(Math.PI / 6),
        -x,
        (220 + x + 180) % 360,
        y + (x % 9) + 1,
        z * 2,
        (1000 * x + 100 * y) / 1000,
        60 + y - (60 - x),
        x * 2 * 0.5 * y,
        z,
        1 - x / z,
        x * z,
        z + t - y,
        (x * x) / (z * z),
        10 * x * (((y % 8) + 1) / 10),
        z,
        z * z - z,
        (2 * x + z + t) / 4,
        (x * z + x * t) / (2 * x),
        (x * y) / Math.sqrt(x ** 2),
        (x + z + t) / 3,
        2 * x + 3 * y,
        x - z,
        0.8 * (10 * x) + 0.3 * (10 * y),
        -z,
        2 * x + z - y,
        Math.min(x + z, z + t, x + t),
        Math.max(x, z) + y,
        3 * z,
        x * z,
        (6 * x) / 6,
        x + z - y,
        (x * y) / y,
        Math.max(x, t, z) - Math.min(x, t, z),
        x / (x + y),
      ];
      assert.equal(expected.length, 56);
      Object.keys(tools).forEach((k, j) => assert.ok(Math.abs(q(k).answer - expected[j]) < 1e-8, k));
    }
});
test('Equivalent fractions and rounding', () => {
  const q = { answer: 1 / 3, wrong: 3, feedback: 'reverse' };
  for (const s of ['1/3', '2 / 6', '0.3333']) assert.ok(assess(q, s)[0]);
  for (const s of ['', '0.333', '2/0', 'Infinity', '0.3334', '3/', '1/3/4', '0x11'])
    assert.ok(!assess(q, s)[0]);
});
