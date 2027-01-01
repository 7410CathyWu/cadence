# Cadence

A bilingual reader that keeps film dialogue and translations in context.

A sentence moves when an editor adds a word. How does its translation stay attached?

[Open the film reader](https://cadence.storefromtara.com/?portfolio=en#cinema/la-la-land) · [Browse talks](https://cadence.storefromtara.com/?portfolio=en#talks)

## Follow a sentence

1. [Bilingual alignment](src/bilingual.js) checks both quoted ranges against the current text. For a selection inside several ranges, the smallest enclosing match wins.
2. After an edit, `remapPairs` finds the unchanged prefix and suffix. It shifts later ranges and drops empty ones.
3. [Visit storage](src/visit.js) keeps portfolio notes in memory so the next visit starts fresh.

[Reading distribution](src/reading-distribution.js) turns library activity into a chart with topic filters. The live site hosts the catalogue and third-party materials separately.

## Run the tests

Use Node.js 24 or later. The JavaScript tests require no package installation.

```sh
node --test test.mjs
```

## Scope

Selected production modules from Cadence, with independent tests written for this public edition. This repository does not contain the complete application or its development history.
