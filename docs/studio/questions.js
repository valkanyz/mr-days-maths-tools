'use strict';
// Fixed seeds keep the projected question, worksheet and marking guide in sync.
const levels = ['Foundation', 'Core', 'Stretch'];
function question(key, seed, level = 1) {
  let state = seed >>> 0;
  const rand = (max) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * max);
  };
  rand(1);
  const n = [2, 7, 14][level] + rand([5, 7, 17][level]),
    m = 2 + rand(4 + level * 3),
    a = n + m,
    b = a + m,
    d = b + n;
  const hard = level === 2;
  // Prompt, answer, scaffold, working, diagnostic distractor and corrective feedback.
  function task() {
    switch (key) {
      case 'class-timer':
        return [
          `How many seconds in ${n} min ${m} s?`,
          60 * n + m,
          'Convert the minutes first.',
          `${n} × 60 + ${m}`,
          100 * n + m,
          'A minute contains 60 seconds.',
        ];
      case 'student-selector':
        return [
          `Of ${m * 100} equal slices, ${n * m} are blue. What percentage is blue?`,
          n,
          'Divide blue slices by all slices.',
          `100 × ${n * m} ÷ ${100 * m}`,
          n / 100,
          'Convert the proportion to a percentage.',
        ];
      case 'fraction-lab':
        return [
          `Write ${n}/${a} with denominator ${a * m}. Give the numerator.`,
          n * m,
          'Find the factor linking the denominators.',
          `${a * m} ÷ ${a} = ${m}, so multiply ${n} by ${m}`,
          n,
          'Both parts must scale by the same factor.',
        ];
      case 'percentages':
        return [
          `A $${100 * m} item is discounted by ${n}%. Find the sale price in dollars.`,
          (100 - n) * m,
          'Find the percentage left to pay.',
          `${100 * m} × ${100 - n}/100`,
          n * m,
          'That is the saving. Subtract it from the original price.',
        ];
      case 'ratios':
        return [
          `Share ${a * m} in the ratio ${n} ∶ ${m}. Find the first share.`,
          n * m,
          'Divide by the total number of parts.',
          `${a * m} ÷ ${a} × ${n}`,
          m,
          'That is one part. Multiply by the first ratio term.',
        ];
      case 'numberline':
        return [
          `Start at −${n}. Subtract −${a}. Where do you finish?`,
          m,
          'Subtracting a negative moves right.',
          `−${n} + ${a}`,
          -n - a,
          'Reverse the direction of the move.',
        ];
      case 'decimals':
        return [
          `Round ${n}.${m % 10}68 to one decimal place.`,
          n + ((m % 10) + 1) / 10,
          'Inspect the hundredths digit.',
          `The 6 raises the tenths digit of ${n}.${m % 10} by one, carrying if needed`,
          n + (m % 10) / 10,
          'Truncating ignores the hundredths digit.',
        ];
      case 'powers':
        return [
          `Evaluate ${n}² × ${n}.`,
          n ** 3,
          'Combine powers with the same base.',
          `${n}² × ${n}¹ = ${n}³`,
          n ** 2,
          'The last factor has exponent one.',
        ];
      case 'finance':
        return [
          `$${10000 * m} earns ${n}% per year compounded annually. Find the balance in dollars after two years.`,
          m * (100 + n) ** 2,
          'Apply the growth factor once per year.',
          `${10000 * m} × (${100 + n}/100)²`,
          m * 100 * (100 + 2 * n),
          'The second year earns interest on the first year’s interest too.',
        ];
      case 'functions':
        return [
          `For f(x) = (x − ${m})² + ${n}, find f(${a}).`,
          n * n + n,
          'Subtract inside the brackets before squaring.',
          `(${a} − ${m})² + ${n} = ${n}² + ${n}`,
          n * n,
          'Remember the vertical shift.',
        ];
      case 'equation-balance':
        return [
          `Solve ${m}x + ${n} = ${m * n + n}.`,
          n,
          'Undo addition before division.',
          `(${m * n + n} − ${n}) ÷ ${m}`,
          n * m,
          'You found the value of the entire x term. Divide by its coefficient.',
        ];
      case 'patterns':
        return [
          `An arithmetic sequence starts ${n}, ${a}, ${b}. Find term ${n + 2}.`,
          n + (n + 1) * m,
          'The first term needs zero jumps.',
          `${n} + ${n + 1} × ${m}`,
          n + (n + 2) * m,
          'Count gaps between terms.',
        ];
      case 'tiles':
        return [
          `Find the coefficient of x in (x + ${n})(x + ${m}).`,
          a,
          'Combine both cross products.',
          `${n}x + ${m}x has coefficient ${n} + ${m}`,
          n,
          'Include both linear terms.',
        ];
      case 'inequalities':
        return [
          `Solve −${m}x < −${n * m}. Give the smallest integer solution.`,
          n + 1,
          'Dividing by a negative reverses the sign.',
          `x > ${n}, so take the next integer after ${n}`,
          n,
          'The boundary is excluded by the strict inequality.',
        ];
      case 'binomial':
        return [
          `Find the coefficient of x² in (1 + x)^${a}.`,
          (a * (a - 1)) / 2,
          'Choose two factors to supply x.',
          `C(${a}, 2) = ${a} × ${a - 1} ÷ 2`,
          a * (a - 1),
          'Order does not matter for this pair.',
        ];
      case 'calculus':
        return [
          `Find the gradient of y = ${m}x² at x = ${n}.`,
          2 * m * n,
          'Use the power rule before substituting.',
          `dy/dx = ${2 * m}x. Evaluate ${2 * m} × ${n}`,
          m * n,
          'Bring down the exponent when differentiating.',
        ];
      case 'integration':
        return [
          `Estimate the integral of x² from 0 to ${n} with one trapezium.`,
          n ** 3 / 2,
          'Average the endpoint heights and multiply by the width.',
          `(0 + ${n * n}) × ${n} ÷ 2`,
          n ** 3,
          'A rectangle at the upper height has twice the required area here.',
        ];
      case 'area':
        return [
          `A rectangle measures ${n} cm by ${a} cm. Find its perimeter in cm.`,
          2 * (n + a),
          'Count both pairs of opposite edges.',
          `2 × (${n} + ${a})`,
          n + a,
          'Include the return edges too.',
        ];
      case 'angles':
        return [
          `One of two adjacent angles on a straight line is ${a}°. Find the other in degrees.`,
          180 - a,
          'A straight turn is half a revolution.',
          `180 − ${a}`,
          90 - a,
          'A right angle is only a quarter-turn.',
        ];
      case 'measurement':
        return [
          `On a 1 ∶ ${100 * m} plan, a wall measures ${n} cm. How long is it in metres?`,
          n * m,
          'Scale up in cm, then convert to m.',
          `${n} × ${m * 100} ÷ 100`,
          100 * m * n,
          'Convert your centimetres to metres.',
        ];
      case 'nets':
        return [
          `Find the total area in cm² of a cube net with side length ${n} cm on each face.`,
          6 * n * n,
          'Count the identical square faces.',
          `6 × ${n}²`,
          n * n,
          'That covers only one face.',
        ];
      case 'pythagoras':
        return [
          `A right triangle has legs ${3 * n} and ${4 * n}. Find the hypotenuse.`,
          5 * n,
          'Combine squares of perpendicular lengths.',
          `√(${3 * n}² + ${4 * n}²) = √${25 * n * n}`,
          7 * n,
          'Add the squares before taking a square root.',
        ];
      case 'trigonometry':
        return [
          `A right triangle has hypotenuse ${2 * n} cm. Find the length in cm opposite 30°.`,
          n,
          'Use sine with opposite and hypotenuse.',
          `${2 * n} × sin 30° = ${2 * n} × ½`,
          4 * n,
          'Multiply the hypotenuse by the sine ratio.',
        ];
      case 'transformations':
        return [
          `Reflect (${n}, ${a}) in the y-axis. Give the new x-coordinate.`,
          -n,
          'Which axis is the mirror?',
          `Reverse the horizontal displacement, giving −(${n})`,
          n,
          'The x-coordinate changes sign across the y-axis.',
        ];
      case 'bearings':
        return [
          `Travel on a bearing of ${220 + n}°. Give the reverse bearing in degrees, as a number.`,
          40 + n,
          'Turn half a revolution.',
          `${220 + n} − 180`,
          140 - n,
          'Subtracting from 360 reflects across north. Turn by 180° instead.',
        ];
      case 'timezones':
        return [
          `At ${m}:00 UTC, what is the hour on a UTC+${(n % 9) + 1} clock in 24-hour time?`,
          m + (n % 9) + 1,
          'A positive offset is ahead of UTC.',
          `${m} + ${(n % 9) + 1}`,
          m - (n % 9) - 1,
          'Add a positive offset when starting at UTC.',
        ];
      case 'circles':
        return [
          `An angle at the circumference is ${a}°. What central angle in degrees subtends the same arc?`,
          2 * a,
          'Use the angle at the centre theorem.',
          `2 × ${a}`,
          a / 2,
          'The central angle is the larger of this pair.',
        ];
      case 'capacity':
        return [
          `Convert ${1000 * n + 100 * m} mL to litres.`,
          n + m / 10,
          'There are 1000 mL per litre.',
          `${1000 * n + 100 * m} ÷ 1000`,
          10 * n + m,
          'Divide by 1000 to change mL to L.',
        ];
      case 'journeys':
        return [
          `A train leaves at 08:${60 - n} and arrives at 09:${String(m).padStart(2, '0')}. How many minutes pass?`,
          a,
          'Split the journey at 09:00.',
          `${n} min to 09:00 plus ${m} more`,
          a + 40,
          'An hour turns over at 60 minutes.',
        ];
      case 'geometry-maker':
        return [
          `A triangle has base ${2 * n} cm and perpendicular height ${m} cm. Find its area in cm².`,
          n * m,
          'Compare with a parallelogram of equal base and height.',
          `${2 * n} × ${m} ÷ 2`,
          2 * n * m,
          'The triangle is half the parallelogram.',
        ];
      case 'dice-lab':
        return [
          `Roll two fair independent dice labelled 1 to ${a}. How many ordered pairs total ${a + 1}?`,
          a,
          'For each first roll find its unique partner.',
          `(1, ${a}) through (${a}, 1) gives one pair per first roll`,
          a * a,
          'Count only pairs with the required total.',
        ];
      case 'coin-lab':
        return [
          `In ${10 * a} tosses, ${10 * n} are heads. Find the fraction that are tails.`,
          m / a,
          'Subtract the heads count first.',
          `(${10 * a} − ${10 * n}) / ${10 * a} = ${m}/${a}`,
          10 * m,
          'Divide the count by the total trials.',
        ];
      case 'arrays':
        return [
          `How many outcomes are in an array with ${n} rows and ${a} columns?`,
          n * a,
          'Each row contains all column choices.',
          `${n} × ${a}`,
          n + a,
          'Count every cell by multiplying the dimensions.',
        ];
      case 'venn':
        return [
          `Of a group, ${a} play cricket and ${b} play tennis, with ${m} in both. How many play at least one?`,
          a + b - m,
          'Remove a double count.',
          `${a} + ${b} − ${m}`,
          a + b,
          'Both groups include the intersection.',
        ];
      case 'tree-lab':
        return [
          `A bag holds ${n} red and ${m} blue counters. Find P(two red) on random draws with replacement.`,
          (n / a) ** 2,
          'Restoring the counter preserves both probabilities.',
          `${n}/${a} × ${n}/${a} = ${n * n}/${a * a}`,
          (n * (n - 1)) / (a * (a - 1)),
          'Replacement restores the original counts before draw two.',
        ];
      case 'distributions':
        return [
          `For ${10 * n} independent trials with success probability 0.${(m % 8) + 1}, find the expected number of successes.`,
          n * ((m % 8) + 1),
          'Add the success probabilities across all trials.',
          `${10 * n} × 0.${(m % 8) + 1}`,
          10 * n,
          'Weight each trial by its chance of success.',
        ];
      case 'plinko-lab':
        return [
          `A ball makes ${a} left or right moves. How many paths contain exactly one right move?`,
          a,
          'Choose the row of the right move.',
          `There is one possible position in each of ${a} rows`,
          1,
          'One destination bin can be reached in several orders.',
        ];
      case 'counting':
        return [
          `Choose a captain and a different deputy from ${a} players. How many assignments?`,
          a * (a - 1),
          'Fill the roles one at a time.',
          `${a} × ${a - 1}`,
          (a * (a - 1)) / 2,
          'Swapping the two roles gives a different assignment.',
        ];
      case 'statistics':
        return [
          `Find the mean of ${n}, ${n}, ${a}, ${b}.`,
          n + 0.75 * m,
          'Count repeated entries too.',
          `(${n} + ${n} + ${a} + ${b}) ÷ 4`,
          n + 0.5 * m,
          'Averaging the middle pair finds the median here.',
        ];
      case 'sampling':
        return [
          `Two groups each have ${n} values. Their means are ${a} and ${b}. Find the combined mean.`,
          (a + b) / 2,
          'The group sizes match, so weight the means equally.',
          `(${a} + ${b}) ÷ 2`,
          a + b,
          'Divide the sum of the means by two equal groups.',
        ];
      case 'inference':
        return [
          `An independent sample has size ${n * n}. Population SD is ${n * m}. Find the standard error of the mean.`,
          m,
          'Divide by the square root of the sample size.',
          `${n * m} ÷ √${n * n}`,
          m / n,
          'Take the square root of sample size before dividing.',
        ];
      case 'timeseries':
        return [
          `For the series ${n}, ${a}, ${b}, ${d}, find the first three-point moving average.`,
          a,
          'Use just the first window of three values.',
          `(${n} + ${a} + ${b}) ÷ 3`,
          (a + b + d) / 3,
          'Start at the very first observation.',
        ];
      case 'matrices-lab':
        return [
          `Multiply row [${n}, ${m}] by column [2, 3]ᵀ. Give the single entry.`,
          2 * n + 3 * m,
          'Pair entries in order and add products.',
          `2 × ${n} + 3 × ${m}`,
          2 * n,
          'Add the second product as well.',
        ];
      case 'vectors':
        return [
          `Find the x-component of (${n}, 3) − (${a}, 2).`,
          -m,
          'Subtract matching components in order.',
          `${n} − ${a}`,
          m,
          'Reversing subtraction reverses the vector.',
        ];
      case 'transitions':
        return [
          `From group A, 80% stay. From B, 30% move to A. With ${10 * n} in A and ${10 * m} in B, find the expected number in A next step.`,
          8 * n + 3 * m,
          'Combine those staying and those arriving.',
          `0.8 × ${10 * n} + 0.3 × ${10 * m}`,
          8 * n,
          'Include arrivals from group B.',
        ];
      case 'complex':
        return [
          `Give the real part of i(${n} + ${a}i).`,
          -a,
          'Expand and replace i².',
          `${n}i + ${a}i² = ${n}i − ${a}. The real part is −${a}`,
          a,
          'The square of i is −1.',
        ];
      case 'vectors3':
        return [
          `Find the dot product of (${n}, ${a}, ${m}) and (2, 1, −1).`,
          3 * n,
          'Multiply corresponding components and add.',
          `2 × ${n} + ${a} − ${m}`,
          2 * n + a + m,
          'The last product is negative.',
        ];
      case 'networks':
        return [
          `A triangle network has edge weights ${n}, ${a} and ${b}. Find its minimum spanning cost.`,
          n + a,
          'Connect all three vertices without forming a cycle.',
          `Take the two lightest edges, ${n} + ${a}`,
          n + a + b,
          'Remove the heaviest edge of this cycle.',
        ];
      case 'projects':
        return [
          `Tasks of ${n} and ${a} days run in parallel. Both must finish before a final ${m}-day task. Find the minimum total days.`,
          b,
          'Use the longer parallel branch.',
          `max(${n}, ${a}) + ${m}`,
          n + a + m,
          'Parallel tasks overlap in time.',
        ];
      case 'target':
        return [
          `Evaluate (${n} + ${m}) × 3.`,
          3 * a,
          'Start with the brackets.',
          `${a} × 3`,
          n + 3 * m,
          'The multiplier applies to both terms.',
        ];
      case 'bingo':
        return [
          `What product matches ${n} × ${a}?`,
          n * a,
          'Break the second factor into two parts.',
          `${n} × ${n} + ${n} × ${m}`,
          n + a,
          'Use repeated addition of equal groups.',
        ];
      case 'risk':
        return [
          `A single fair die pays ${6 * n} points on a six and zero otherwise. Find the expected points.`,
          n,
          'Weight each payoff by its probability.',
          `${6 * n} × 1/6 + 0 × 5/6`,
          6 * n,
          'Account for the five zero outcomes too.',
        ];
      case 'pirate':
        return [
          `Start with ${n} coins, gain ${a}, then lose ${m}. How many remain?`,
          2 * n,
          'Use a negative change for the loss.',
          `${n} + ${a} − ${m}`,
          n + a + m,
          'A loss decreases the balance.',
        ];
      case 'cray':
        return [
          `Split ${n * m} points equally among ${m} players. How many per player?`,
          n,
          'Equal shares require division.',
          `${n * m} ÷ ${m}`,
          m * n,
          'Find each player’s share of that total.',
        ];
      case 'ecology-lab':
        return [
          `The counts in three squares are ${n}, ${b}, ${a}. What is their range?`,
          2 * m,
          'Find the largest and smallest values.',
          `${b} − ${n}`,
          m,
          'Compare the extremes after ordering the data.',
        ];
      case 'natural-selection-lab':
        return [
          `A chart shows ${n} circles and ${m} triangles. What fraction of the symbols are circles?`,
          n / a,
          'Use all symbols as the denominator.',
          `${n}/(${n} + ${m}) = ${n}/${a}`,
          n / m,
          'Triangles alone do not make the whole.',
        ];
      default:
        throw Error('Unknown tool');
    }
  }
  const [prompt, answer, hint, work, wrong, feedback] = task();
  const extra = hard ? ' Justify your result on paper.' : '';
  const choices = [answer, wrong];
  for (const v of [answer * 2, answer / 2, answer + 1, answer - 1, 0, 3]) {
    if (choices.length === 4) break;
    if (choices.every((x) => Math.abs(x - v) > 0.0001)) choices.push(v);
  }
  for (let i = 3; i > 0; i--) {
    const j = rand(i + 1);
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  return { prompt: prompt + extra, answer, hint, work, wrong, feedback, choices };
}
function numberText(x) {
  for (let d = 1; d <= 4000; d++)
    if (Math.abs(Math.round(x * d) - x * d) < 1e-8) {
      return d === 1
        ? String(Math.round(x))
        : 1000 % d === 0
          ? String(+x.toFixed(3))
          : Math.round(x * d) + '/' + d;
    }
  return '≈ ' + x.toFixed(4);
}
function assess(q, value) {
  const parts = value
    .trim()
    .replaceAll('−', '-')
    .split('/')
    .map((x) => x.trim());
  const x = Number(parts[0]) / (parts.length === 2 ? Number(parts[1]) : 1);
  if (parts.length > 2 || parts.some((p) => !/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(p)) || !Number.isFinite(x))
    return [false, 'Enter a finite number or a fraction with a non-zero denominator.'];
  const near = (v) =>
    Math.abs(v - x) < 1e-9 || (!Number.isInteger(v * 1000) && Math.abs(x - Number(v.toFixed(4))) < 1e-9);
  if (near(q.answer)) return [true, 'Correct. ' + q.work + ' → ' + numberText(q.answer)];
  return [
    false,
    near(q.wrong) ? q.feedback : Math.abs(x + q.answer) < 1e-9 ? 'Check the sign of your result.' : q.hint,
  ];
}
