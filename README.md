# Small policy checker

Requires Node.js 18 or newer. No dependencies, network requests, or API keys.
Run these commands from this directory:

```sh
node check.js cases/reference.txt cases/mixed.txt
node --test
```

For your own files: `node check.js reference.txt answer.txt`.
Output is JSON with a `claim`, `verdict`, and closest reference sentence as
`evidence` for every nonempty claim. Empty references produce unsupported
verdicts with null evidence. Missing files or invalid arguments exit with code 1.

## How it works

Split on sentence punctuation (preserving decimal numbers), lowercase, and
remove common stopwords and greetings. Match unique keywords, including numbers.
Choose the reference sentence sharing the most keywords; ties use the first.
Claim keyword coverage of at least 80% is supported, at least 40% is partial,
and anything lower is unsupported. A number absent from the chosen evidence,
or disagreement on whether negation is present, overrides this to unsupported.
Negation includes `no`, `not`, `never`, `cannot`, and words ending in `n't` (including
curly apostrophes); these remain keywords. Sentences without keywords are skipped.

## Examples and tests

The three CLI tests check verdicts, evidence, and claim text. The supported case
also checks that “Thanks!” is skipped. The unsupported case changes 7 days to
2 days. The mixed case covers all three verdicts and negation disagreements,
including each recognized negation form and negation added to a positive policy.

## Where it gets it wrong

Keyword overlap is not proof: word order, synonyms, plurals, exceptions, and
meaning are ignored. Negation is only a presence flag, so scope and double
negation can fool it. Numbers are matched literally, without units or meaning;
spelled-out numbers aren't recognized as numbers. Abbreviations may split
incorrectly, and a sentence can contain multiple claims. Evidence is always
one sentence, so facts spread across sentences may be missed. Thresholds are
heuristics and can accept invented details when enough other words match.

## One thing I'd change

Match numbers together with their units, so “7 days” cannot support “7 months”.
