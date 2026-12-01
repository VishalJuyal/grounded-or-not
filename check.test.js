const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const policy = fs.readFileSync(path.join(__dirname, 'cases/reference.txt'), 'utf8')
  .trim().split('\n');
const cases = [
  { name: 'supported', verdicts: Array(6).fill('supported'), evidence: [0, 1, 2, 3, 4, 5] },
  { name: 'unsupported', verdicts: ['unsupported'], evidence: [1] },
  { name: 'mixed', verdicts: ['supported', 'partial', ...Array(6).fill('unsupported')],
    evidence: [1, 1, 2, 3, 4, 5, 0, 0] },
];

for (const example of cases) {
  test(example.name, () => {
    const result = JSON.parse(execFileSync(process.execPath, [
      path.join(__dirname, 'check.js'), path.join(__dirname, 'cases/reference.txt'),
      path.join(__dirname, `cases/${example.name}.txt`),
    ], { encoding: 'utf8' }));
    assert.deepEqual(result.map(item => item.verdict), example.verdicts);
    assert.deepEqual(result.map(item => item.evidence), example.evidence.map(i => policy[i]));
    const claims = fs.readFileSync(path.join(__dirname, `cases/${example.name}.txt`), 'utf8')
      .trim().split('\n').filter(line => line !== 'Thanks!');
    assert.deepEqual(result.map(item => item.claim), claims);
  });
}
