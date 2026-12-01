const fs = require('node:fs');

const STOPWORDS = new Set(('a an the and or but if then is are was were be been being ' +
  'to of in on at for from with by as it its this that these those i we you your our ' +
  'they their he she them can could will would should do does did have has had ' +
  'please thanks thank').split(' '));

function sentences(text) {
  // Keep decimal points inside numbers; other periods end a sentence.
  return (text.match(/(?:\d+\.\d+|[^.!?])+[.!?]*/g) || [])
    .map(sentence => sentence.trim()).filter(Boolean);
}

function analyze(sentence) {
  const tokens = sentence.toLowerCase().replace(/’/g, "'")
    .match(/[a-z]+(?:'[a-z]+)*|\d+(?:\.\d+)?/g) || [];
  const isNegation = word => ['no', 'not', 'never', 'cannot'].includes(word) || word.endsWith("n't");
  return {
    keywords: new Set(tokens.filter(word => isNegation(word) || !STOPWORDS.has(word))),
    numbers: new Set(tokens.filter(word => /^\d/.test(word))),
    negative: tokens.some(isNegation),
  };
}

function check(reference, answer) {
  const evidence = sentences(reference).map(text => ({ text, ...analyze(text) }));
  const results = [];
  for (const claim of sentences(answer)) {
    const info = analyze(claim);
    if (info.keywords.size === 0) continue;
    let closest = null;
    let bestOverlap = -1;
    for (const candidate of evidence) {
      const overlap = [...info.keywords].filter(word => candidate.keywords.has(word)).length;
      if (overlap > bestOverlap) {
        closest = candidate;
        bestOverlap = overlap;
      }
    }
    const coverage = Math.max(0, bestOverlap) / info.keywords.size;
    let verdict = coverage >= 0.8 ? 'supported' : coverage >= 0.4 ? 'partial' : 'unsupported';
    if (!closest || info.negative !== closest.negative ||
        [...info.numbers].some(number => !closest.numbers.has(number))) {
      verdict = 'unsupported';
    }
    results.push({ claim, verdict, evidence: closest ? closest.text : null });
  }
  return results;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length !== 2) {
    console.error('Usage: node check.js reference.txt answer.txt');
    process.exitCode = 1;
  } else {
    try {
      console.log(JSON.stringify(check(fs.readFileSync(args[0], 'utf8'),
        fs.readFileSync(args[1], 'utf8')), null, 2));
    } catch (error) {
      console.error(`Error: ${error.message}`);
      process.exitCode = 1;
    }
  }
}

module.exports = { check };
