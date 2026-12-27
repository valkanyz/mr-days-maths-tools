'use strict';
const sources = [
  'https://k10outline.scsa.wa.edu.au/__data/assets/pdf_file/0004/1229467/Mathematics_Scope-and-sequence7-10_For-implementation-in-2026.PDF',
  'https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0014/1232204/Mathematics-Essential-General-Year-11-Syllabus-for-teaching-from-2026.PDF',
  'https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0003/1121907/Mathematics-Essential-General-Year-12-Syllabus-for-teaching-from-January-2025_pdf.PDF',
  'https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0007/1232188/Mathematics-Applications-ATAR-Year-11-Syllabus-for-teaching-from-2026.PDF',
  'https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0009/1121310/Mathematics-Applications-ATAR-Year-12-Syllabus-for-teaching-from-January-2025_pdf.PDF',
  'https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0006/1232178/Mathematics-Methods-ATAR-Year-11-Syllabus-for-teaching-from-2026.PDF',
  'https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0006/1211298/Mathematics-Methods-ATAR-Year-12-Syllabus-for-teaching-from-January-2026.PDF',
  'https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0004/1230673/Mathematics-Specialist-ATAR-Year-11-Syllabus-for-teaching-from-2026.PDF',
  'https://senior-secondary.scsa.wa.edu.au/__data/assets/pdf_file/0015/1121280/Mathematics-Specialist-ATAR-Year-12-Syllabus-for-teaching-from-January_2025.PDF',
];
const courses = { E: 'Essential', A: 'Applications', M: 'Methods', S: 'Specialist' };
const topics = {
  E: [
    'Calculations and rates',
    'Formulas',
    'Measurement',
    'Graphs',
    'Data',
    'Percentages',
    'Rates and ratios',
    'Time and motion',
    'Measurement',
    'Scales and models',
    'Graphs',
    'Data collection',
    'Relative frequencies',
    'Earth and time zones',
    'Loans and compound interest',
  ],
  A: [
    'Consumer arithmetic',
    'Algebra and matrices',
    'Shape and measurement',
    'Univariate data',
    'Trigonometry',
    'Linear equations',
    'Bivariate data',
    'Sequences',
    'Graphs and networks',
    'Time series',
    'Loans and annuities',
    'Network decisions',
  ],
  M: [
    'Counting and probability',
    'Functions',
    'Trigonometry',
    'Exponential functions',
    'Sequences and series',
    'Differential calculus',
    'Differentiation',
    'Integration',
    'Discrete distributions',
    'Logarithms',
    'Normal distribution',
    'Intervals for proportions',
  ],
  S: [
    'Geometry',
    'Combinatorics',
    'Vectors',
    'Trigonometry',
    'Matrices',
    'Complex numbers',
    'Complex numbers',
    'Functions and graphs',
    'Vectors in space',
    'Integration',
    'Rates and differential equations',
    'Statistical inference',
  ],
};
function topic(tag) {
  if (!isNaN(+tag)) return 'Year ' + tag;
  const [c, u, t] = tag;
  return courses[c] + ' ' + u + '.' + t + ' · ' + topics[c][(u - 1) * (c === 'E' ? 4 : 3) + (+t - 1)];
}
// Each row supplies suggested contexts, prerequisite, investigation and a further challenge.
const content = {};
const rows = `class-timer|7 E24|Convert minutes and seconds|How many equal work periods fit into ten minutes with a break between each?|Compare two schedules with different numbers of breaks.
student-selector|7 8 E41|Count equally likely outcomes|Does each name have the same chance after a winner is removed?|Compare two draws with and without replacement using fictional names.
fraction-lab|7 8 E11|Identify equal parts|Can you change the denominator and keep the shaded amount fixed?|Find three representations and explain the common scale factor.
percentages|7 8 9 E11 E22 A11|Write fractions as decimals|Does a 20% rise followed by a 20% fall restore the original amount?|Find the rise that reverses a 20% discount.
ratios|7 8 9 E11 E23 A11|Divide into equal groups|Which of two pack sizes gives better value?|Find the price at which the larger pack stops being cheaper per unit.
numberline|7 8|Order signed numbers|What happens to the endpoint when you subtract a negative number?|Draw two different journeys that end at −3.
decimals|7 8 E11|Identify place value|Does rounding twice give the same result as rounding once?|Compare rounding 2.449 directly to tenths with rounding via hundredths.
powers|7 8 9 10 M21|Multiply equal factors|How does increasing an exponent by one affect the value?|Compare bases above one and between zero and one.
finance|9 10 E43 A11 A32 A42 M22|Calculate a percentage|When does compound growth first exceed simple growth at the same positive annual rate?|Double the principal and compare the ratio of balances.
functions|8 9 10 A23 M12 M21 M41 S32 E14 E33|Plot ordered pairs|What controls the position of a parabola’s turning point?|Construct two curves with the same roots and different vertices.
equation-balance|7 8 9 A23 E12|Use inverse operations|Which changes to both sides preserve the solution?|Test multiplication by zero and explain the lost information.
patterns|7 8 9 A32 M22|Continue a sequence|Can the same first three terms have different continuations?|Compare a constant difference with a rule that changes after term three.
tiles|8 9 10|Distribute a multiplier|How do the edges of a rectangle determine the middle term of a quadratic?|Find two integer factor pairs with the same product and different sums.
inequalities|8 9 10 A23|Order signed numbers|When must the inequality sign reverse?|Test points on both sides of a boundary after dividing by −2.
binomial|10 M11 S12|Expand two brackets|Where do the coefficients in a binomial expansion come from?|Explain why the sum of row n of Pascal’s triangle is 2ⁿ.
calculus|M23 M31 S42|Calculate a gradient|What does a secant approach as its two points come closer?|Compare approaching a corner from the left and right.
integration|M32 S41|Calculate a trapezium area|Which estimate is larger for an increasing convex curve?|Compare errors on doubling the number of strips for y = x².
area|7 8 9 E13 E31 A13|Add side lengths|Can two rectangles have the same perimeter and different areas?|Maximise area for a perimeter of 24 using whole-number sides.
angles|7 8 9 S11|Recognise a straight angle|Which angle pairs remain equal as a transversal rotates across parallel lines?|Break parallelism and identify the relationships that survive.
measurement|7 8 9 E13 E31 E32 A13|Convert lengths|Does doubling a scale factor double area?|Build a table for length, area and volume scale factors.
nets|7 8 E13 E31 A13|Recognise faces and edges|Does every arrangement of six joined squares fold into a cube?|Sketch a failing net and identify overlapping faces.
pythagoras|8 9 10 A22|Square a length|What happens to the hypotenuse when both legs double?|Explain why adding one to both legs has a different effect.
trigonometry|9 10 A22 M13 S21|Label a right triangle|Why is the sine ratio unchanged under enlargement?|Compare sine of an angle with cosine of its complement.
transformations|7 8 9 S11|Read coordinates|Does a reflection followed by a translation commute?|Find a translation direction for which order makes no difference.
bearings|9 10 A22 E32|Measure clockwise angles|How do forward and reverse bearings differ in a plane?|Give a rule that also works across north.
timezones|7 E24 E42|Read 24-hour time|Can two places have different dates at the same instant?|Find a pair of offsets and a departure time that cross midnight.
circles|10 S11|Identify an arc and chord|How does an angle at the circumference change along the same segment?|Move to the other segment and relate the two angles.
capacity|7 8 9 10 E13 E31 A13|Convert cubic units|How does capacity change when all dimensions double?|Find another way to double capacity by changing just one dimension.
journeys|7 8 E24 E14|Read a timetable|Which service minimises total time including waiting?|Change the arrival time at the station and compare choices.
geometry-maker|7 8 9 10 E32 S11|Measure lengths and angles|Can two different triangles share the same base and height?|Move the apex on a parallel line and justify what stays constant.
dice-lab|7 8 9 E41 M11|List possible outcomes|Are all totals of two fair dice equally likely?|Explain the symmetric frequencies either side of seven.
coin-lab|7 8 9 E41 M11|Interpret relative frequency|Will twice as many tosses always bring the proportion closer to one half?|Compare three runs and distinguish a tendency from a guarantee.
arrays|8 9 10 M11|List ordered pairs|How does adding one outcome change a sample space?|Compare an array of ordered outcomes with unordered pairs.
venn|8 9 10 M11|Read set labels|How does overlap change the number in at least one set?|Keep both set totals fixed and find the largest possible overlap.
tree-lab|9 10 M11|Multiply fractions|How does replacement affect the second branch probabilities?|Compare the probability of two matches in the two models.
distributions|10 M33 M42|Interpret probability|What changes when spread increases but the mean stays fixed?|Compare the mass within one fixed distance of the mean.
plinko-lab|9 10 M33|Count left and right moves|Why do central bins tend to fill faster than edge bins?|Count paths to each bin after four independent fair moves.
counting|9 10 M11 S12|Apply the product rule|When does order change the number of selections?|Compare a two-person committee with a captain and deputy.
statistics|7 8 9 10 E21 A21|Order a data set|Which measures of centre and spread change when the maximum rises from 18 to 40?|Find a different change that moves the median but keeps the mean fixed.
sampling|8 9 10 E34 M43 S43|Calculate a sample mean|Can a large sample still give a misleading estimate?|Compare repeated random samples with a deliberately biased selection.
inference|S43|Understand standard deviation|How does sample size affect interval width with known population spread?|Predict the size needed to halve the margin of error.
timeseries|10 A41 E33|Read a line graph|What features disappear as the moving average window grows?|Compare two windows and describe the effect near the ends.
matrices-lab|A12 S22|Multiply rows by columns|When can you reverse the order of a matrix product?|Find two square matrices that commute and two that do not.
vectors|S13 S22|Read coordinates|Which vector additions result in zero displacement?|Show two different closed paths using the same vectors.
transitions|A12 S22|Interpret proportions|Can a population split stay fixed after a transition?|Test two different starting splits over several steps.
complex|S23 S31|Plot coordinates|How does multiplication by i change a point?|Predict and verify four successive applications.
vectors3|S33|Use Pythagoras in a plane|Which vectors of equal length point in different directions?|Construct a perpendicular pair and check their dot product.
networks|A33 A43|Add edge weights|Can two different spanning trees have the same minimum cost?|Change just one weight to break a tie.
projects|A43|Add durations|Does shortening one task always shorten the whole project?|Create two critical paths and test a one-day reduction.
target|7 8 E11|Apply order of operations|How many expressions reach one target with the same numbers?|Compare solutions with and without brackets.
bingo|7 E11|Recall multiplication facts|Which products have several different factor pairs on a 12 by 12 table?|Explain why some numbers never occur.
risk|8 9 10 E41 M33|Multiply by a probability|When is one more roll worth the risk?|Compare a high score and a low score using the same rule.
pirate|7 8 E11|Add signed numbers|How can two different sequences of gains and losses tie?|Change one loss into a gain and quantify the change.
cray|7 8 E23|Divide totals into shares|How does the return per person change as more players share a fixed catch?|Find the smallest total that splits evenly among three or four players.
ecology-lab|8 9 E34|Find an arithmetic mean|How much can one unusual count move a sample mean?|Compare two equal-sized lists with the same total and different ranges.
natural-selection-lab|8 9 E21|Read a frequency table|Can the count of a category rise while its share falls?|Show two numerical examples using different totals.`;
for (const row of rows.split('\n')) {
  const [key, tags, prior, prompt, extend] = row.split('|');
  content[key] = { tags: tags.split(' '), prior, prompt, extend };
}
