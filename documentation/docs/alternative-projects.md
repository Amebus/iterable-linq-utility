# Alternative Projects

*Checked on 2026-12-29.*

## Will the same query run twice?

For one pass over a synchronous iterable, start with the [native Iterator Helpers][native-from] in ES2025. If you need to run a query twice, [a chain in this library](architecture.md#a-chain-step-by-step) asks the collection for a fresh iterator each time.

```ts
import { from } from 'iterable-linq-utility';

const xs = [2, 3];
const double = (n: number) => n * 2;

const once = Iterator.from(xs).map(double);
const query = from(xs).map(double);

Array.from(once);  // [4, 6]
Array.from(once);  // []
Array.from(query); // [4, 6]
Array.from(query); // [4, 6]
```

The **source** also matters. Try replacing `from(xs)` with `from(xs.values())`. The chain now holds a [single iterator][replay] and the second read is empty. If the source can only be read once, [`memoize()`][memo] lets consumers share the values already fetched.

## Mapping a collection

The tables compare how each library maps an array `xs` with a callback `f`.

**Re-runnable** means a second read of the same result calls `f` again. **Single-use** means it yields nothing the second time. **Eager** means the call computes the values immediately. Reading the result again reuses those values.

### Iterable inputs

These calls work with both arrays and sets. The last column shows how to supply an asynchronous iterable.

| Library | Call | Evaluation | Async input |
| --- | --- | --- | --- |
| [Native helpers][native-from] | [`Iterator.from(xs).map(f)`][native-map] | Lazy, single-use | No |
| [iterable-linq-utility](architecture.md#a-chain-step-by-step) | `from(xs).map(f)` | Lazy, re-runnable | No |
| [LINQ to TypeScript][linq-to-typescript-site] | [`from(xs).select(f)`][linq-to-typescript-map] | Lazy, re-runnable | [`fromAsync(factory)`][linq-to-typescript-async] |
| [linq.js][linq-site] | [`Enumerable.from(xs).select(f)`][linq-map] | Lazy, re-runnable | No |
| [IxJS][ix-site] | [`from(xs).pipe(map(f))`][ix-map] | Lazy, re-runnable | [`ix/asynciterable`][ix-async] |
| [FxTS][fxts-core-site] | [`map(f, xs)`][fxts-core-map] | Lazy, single-use | Same call |
| [iter-tools][iter-tools-site] | [`map(f, xs)`][iter-tools-type] | Lazy, [re-runnable][iter-tools-map] | [`asyncMap`][iter-tools-async] |
| [iter-ops][iter-ops-site] | [`pipe(xs, map(f))`][iter-ops-map] | Lazy, re-runnable | Same call |
| [itertools][itertools-site] | [`imap(xs, f)`][itertools-map] | Lazy, single-use | No |
| itertools | [`map(xs, f)`][itertools-map] | Eager | No |

**LINQ to TypeScript** keeps the fluent LINQ vocabulary across [synchronous inputs][linq-to-typescript-from] and async generators. Pass the generator function itself to `fromAsync` so each read can start a new generator.

**linq.js** can also query a plain object as key-value pairs. For example, `Enumerable.from({ red: 2 }).select(p => p.key).toArray()` returns `['red']`.

**IxJS** suits projects that use both sync and async pipelines. Import operators from `ix/iterable/operators` or `ix/asynciterable/operators` to match the source.

**FxTS** uses the same `map` for synchronous and asynchronous iterables. To make a second pass over an array, call `map` again.

**iter-tools** lets you pass the source last or [leave it out][iter-tools-type] to make a reusable function. Use `asyncMap` when the mapper returns a promise.

**iter-ops** lets the source determine whether a pipeline is synchronous or asynchronous. Its [`pipeSync` and `pipeAsync`][iter-ops-site] variants make that choice explicit.

**itertools** gives you a choice at the call site. Use `map` for an array of results and `imap` when you may stop early.

### Array inputs

Use these forms when the data is already in an array. The calls below take synchronous input.

| Library | Call | Evaluation |
| --- | --- | --- |
| [linqts][linqts-site] | [`new List(xs).Select(f)`][linqts-map] | Eager |
| [Lodash][lodash-site] | [`_.map(xs, f)`][lodash-map] | Eager |
| Lodash | [`_.chain(xs).map(f)`][lodash-chain] | Deferred until `.value()`, re-runnable |
| [Ramda][ramda-site] | [`map(f, xs)` or `map(f)(xs)`][ramda-map] | Eager |
| [Remeda][remeda-site] | [`map(xs, f)` or `map(f)(xs)`][remeda-map] | Eager |
| [Rambda][rambda-site] | [`map(f)(xs)`][rambda-map] | Eager |

**linqts** wraps an [array in a typed `List`][linqts-type]. Choose it for C#-style method names and a new list after each `Select`.

**Lodash** maps over arrays and objects. Use `_.map` for an immediate result or save a chain and call `.value()` when you want to evaluate it.

**Ramda** can map over objects as well as arrays. Partially apply `map(f)` to use the same transformation in several pipelines.

**Remeda** also supports a [lazy pipeline][remeda-pipe]. For example, `pipe(xs, map(x => x * 2), take(1))` maps only the first value of a non-empty array.

**Rambda** passes the index to the callback. Use `map((name, i) => [i, name])` to make a function that numbers the names in any array.

## Package details

The native helpers need no package. [TypeScript 5.6][native-ts] added declarations for them.

The version links to the published manifest and the date to the npm registry's release history (`time`, UTC). **Source / types** shows the implementation language and whether the package bundles TypeScript declarations. **Deps** counts direct entries in `dependencies`.

For [tree shaking][tree], start with the ES module (ESM) entry. A **†** marks packages that also declare `"sideEffects": false`. The bundler, entry point and imports determine what it can remove. CJS means CommonJS.

| Package | Latest | Published | Modules | Source / types | Deps | License |
| --- | --- | --- | --- | --- | ---: | --- |
| `linq-to-typescript` | [12.1.2][linq-to-typescript-pkg] | [2026-11-18][linq-to-typescript-time] | ESM | [TS][linq-to-typescript-src] / yes | 0 | MIT |
| `linq` | [4.0.3][linq-pkg] | [2024-05-19][linq-time] | ESM | [JS][linq-src] / yes | 0 | MIT |
| `ix` | [7.0.0][ix-pkg] | [2024-07-10][ix-time] | ESM, CJS † | [TS][ix-src] / yes | 2 | MIT |
| `@fxts/core` | [2.1.2][fxts-core-pkg] | [2026-12-27][fxts-core-time] | ESM, CJS † | [TS][fxts-core-src] / yes | 1 | Apache-2.0 |
| `iter-tools` | [7.5.4][iter-tools-pkg] | [2025-06-02][iter-tools-time] | ESM, CJS † | [JS][iter-tools-src] / yes | 1 | MIT |
| `iter-ops` | [3.5.0][iter-ops-pkg] | [2024-08-09][iter-ops-time] | ESM, CJS † | [TS][iter-ops-src] / yes | 0 | MIT |
| `itertools` | [2.7.1][itertools-pkg] | [2026-05-21][itertools-time] | ESM, CJS † | [TS][itertools-src] / yes | 0 | MIT |
| `linqts` | [3.4.1][linqts-pkg] | [2026-11-16][linqts-time] | ESM | [TS][linqts-src] / yes | 0 | MIT |
| `lodash` | [4.18.1][lodash-pkg] | [2026-04-01][lodash-time] | CJS | [JS][lodash-src] / no | 0 | MIT |
| `ramda` | [0.33.0][ramda-pkg] | [2026-12-20][ramda-time] | ESM, CJS † | [JS][ramda-src] / no | 0 | MIT |
| `remeda` | [2.62.4][remeda-pkg] | [2026-11-24][remeda-time] | ESM, CJS † | [TS][remeda-src] / yes | 0 | MIT |
| `rambda` | [11.4.0][rambda-pkg] | [2026-11-18][rambda-time] | ESM, CJS † | [JS][rambda-src] / yes | 0 | MIT |

## Not maintained on npm since 2022

These packages last published to npm before 2023. The cutoff measures releases only. Follow the project link to check for more recent work in the repository.

| Project | Last release | Scope |
| --- | --- | --- |
| [Sequency][sequency-site] | [0.20.0 · 2022-03-06][sequency-time] | Kotlin-style sequence operations for iterables |
| [node-enumerable][node-enumerable-site] | [6.0.0 · 2020-12-13][node-enumerable-time] | LINQ operations for ES2017 |
| [linq-es2015][linq-es2015-site] | [2.5.1 · 2020-06-28][linq-es2015-time] | A LINQ implementation for ES2015 |
| [iterare][iterare-site] | [1.2.1 · 2020-06-06][iterare-time] | Array methods for ES6 iterators |
| [itiriri][itiriri-site] | [2.0.1 · 2019-05-17][itiriri-time] | Queries over the ES6 iteration protocol |
| [Linq-Collections][linq-collections-site] | [1.0.254 · 2018-04-23][linq-collections-time] | LINQ with list, dictionary and stack types |
| [Lazy.js][lazy.js-site] | [0.5.1 · 2018-02-07][lazy.js-time] | Deferred collection operations in the style of Underscore |
| [wu.js][wu-site] | [2.1.0 · 2015-09-27][wu-time] | Combinators for ES6 iterators |

[fxts-core-map]: https://cdn.jsdelivr.net/npm/@fxts/core@2.1.2/dist/esm/Lazy/map.js
[fxts-core-pkg]: https://cdn.jsdelivr.net/npm/@fxts/core@2.1.2/package.json
[fxts-core-site]: https://github.com/marpple/FxTS
[fxts-core-src]: https://raw.githubusercontent.com/marpple/FxTS/26c066fbe5febaf040019921789f63ca09623938/src/Lazy/map.ts
[fxts-core-time]: https://registry.npmjs.org/@fxts%2fcore
[iter-ops-map]: https://cdn.jsdelivr.net/npm/iter-ops@3.5.0/dist/index.mjs
[iter-ops-pkg]: https://cdn.jsdelivr.net/npm/iter-ops@3.5.0/package.json
[iter-ops-site]: https://github.com/vitaly-t/iter-ops
[iter-ops-src]: https://raw.githubusercontent.com/vitaly-t/iter-ops/46530e7cff7c5fea40c86597cb5487fe5b4477f0/src/ops/map.ts
[iter-ops-time]: https://registry.npmjs.org/iter-ops
[iter-tools-async]: https://cdn.jsdelivr.net/npm/iter-tools@7.5.4/impls/$map/async-map.d.ts
[iter-tools-map]: https://cdn.jsdelivr.net/npm/iter-tools@7.5.4/internal/iterable.js
[iter-tools-pkg]: https://cdn.jsdelivr.net/npm/iter-tools@7.5.4/package.json
[iter-tools-site]: https://github.com/iter-tools/iter-tools
[iter-tools-src]: https://raw.githubusercontent.com/iter-tools/iter-tools/v7.5.4/src/impls/$map/map.js
[iter-tools-time]: https://registry.npmjs.org/iter-tools
[iter-tools-type]: https://cdn.jsdelivr.net/npm/iter-tools@7.5.4/impls/$map/map.d.ts
[iterare-site]: https://github.com/felixfbecker/iterare
[iterare-time]: https://registry.npmjs.org/iterare
[itertools-map]: https://cdn.jsdelivr.net/npm/itertools@2.7.1/dist/index.js
[itertools-pkg]: https://cdn.jsdelivr.net/npm/itertools@2.7.1/package.json
[itertools-site]: https://github.com/nvie/itertools
[itertools-src]: https://raw.githubusercontent.com/nvie/itertools/fabd5d75d07b2dee40db1a1b19bb0bcc1604910a/src/itertools.ts
[itertools-time]: https://registry.npmjs.org/itertools
[itiriri-site]: https://github.com/labs42io/itiriri
[itiriri-time]: https://registry.npmjs.org/itiriri
[ix-async]: https://cdn.jsdelivr.net/npm/ix@7.0.0/asynciterable/operators/map.mjs
[ix-map]: https://cdn.jsdelivr.net/npm/ix@7.0.0/iterable/operators/map.mjs
[ix-pkg]: https://cdn.jsdelivr.net/npm/ix@7.0.0/package.json
[ix-site]: https://github.com/ReactiveX/IxJS
[ix-src]: https://raw.githubusercontent.com/ReactiveX/IxJS/b8890f1010347ac2242398801d1405e51a4d3396/src/iterable/operators/map.ts
[ix-time]: https://registry.npmjs.org/ix
[lazy.js-site]: https://github.com/dtao/lazy.js
[lazy.js-time]: https://registry.npmjs.org/lazy.js
[linq-collections-site]: https://github.com/isc30/linq-collections
[linq-collections-time]: https://registry.npmjs.org/linq-collections
[linq-es2015-site]: https://github.com/ENikS/Linq
[linq-es2015-time]: https://registry.npmjs.org/linq-es2015
[linq-map]: https://cdn.jsdelivr.net/npm/linq@4.0.3/linq.js
[linq-pkg]: https://cdn.jsdelivr.net/npm/linq@4.0.3/package.json
[linq-site]: https://github.com/mihaifm/linq
[linq-src]: https://raw.githubusercontent.com/mihaifm/linq/6886f616bf699f0024f03dc5a6d001944e132492/linq.js
[linq-time]: https://registry.npmjs.org/linq
[linq-to-typescript-async]: https://cdn.jsdelivr.net/npm/linq-to-typescript@12.1.2/types/async/static/fromAsync.d.ts
[linq-to-typescript-from]: https://cdn.jsdelivr.net/npm/linq-to-typescript@12.1.2/esm/sync/static/from.js
[linq-to-typescript-map]: https://cdn.jsdelivr.net/npm/linq-to-typescript@12.1.2/esm/sync/_private/select.js
[linq-to-typescript-pkg]: https://cdn.jsdelivr.net/npm/linq-to-typescript@12.1.2/package.json
[linq-to-typescript-site]: https://github.com/arogozine/LinqToTypeScript
[linq-to-typescript-src]: https://raw.githubusercontent.com/arogozine/LinqToTypeScript/2a47717bbb3993cf5911291e7738abadf331cec0/src/sync/_private/select.ts
[linq-to-typescript-time]: https://registry.npmjs.org/linq-to-typescript
[linqts-map]: https://cdn.jsdelivr.net/npm/linqts@3.4.1/dist/src/list.js
[linqts-pkg]: https://cdn.jsdelivr.net/npm/linqts@3.4.1/package.json
[linqts-site]: https://github.com/kutyel/linq.ts
[linqts-src]: https://raw.githubusercontent.com/kutyel/linq.ts/1719ecc220d651618338dd9d460410dba4cecba3/src/list.ts
[linqts-time]: https://registry.npmjs.org/linqts
[linqts-type]: https://cdn.jsdelivr.net/npm/linqts@3.4.1/dist/src/list.d.ts
[lodash-chain]: https://cdn.jsdelivr.net/npm/lodash@4.18.1/wrapperLodash.js
[lodash-map]: https://cdn.jsdelivr.net/npm/lodash@4.18.1/map.js
[lodash-pkg]: https://cdn.jsdelivr.net/npm/lodash@4.18.1/package.json
[lodash-site]: https://github.com/lodash/lodash
[lodash-src]: https://raw.githubusercontent.com/lodash/lodash/4f0b76e2eca13de1c1fe8b4305abc1f7d63f4b86/map.js
[lodash-time]: https://registry.npmjs.org/lodash
[memo]: api-reference/transformations.md#memoize
[native-from]: https://tc39.es/ecma262/2025/multipage/control-abstraction-objects.html#sec-iterator.from
[native-map]: https://tc39.es/ecma262/2025/multipage/control-abstraction-objects.html#sec-iterator.prototype.map
[native-ts]: https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-6.html#iterator-helper-methods
[node-enumerable-site]: https://github.com/mkloubert/node-enumerable
[node-enumerable-time]: https://registry.npmjs.org/node-enumerable
[rambda-map]: https://cdn.jsdelivr.net/npm/rambda@11.4.0/src/map.js
[rambda-pkg]: https://cdn.jsdelivr.net/npm/rambda@11.4.0/package.json
[rambda-site]: https://github.com/selfrefactor/rambda
[rambda-src]: https://raw.githubusercontent.com/selfrefactor/rambda/09a5076b0e030945aded25906beea42b2c03385d/src/map.js
[rambda-time]: https://registry.npmjs.org/rambda
[ramda-map]: https://cdn.jsdelivr.net/npm/ramda@0.33.0/es/map.js
[ramda-pkg]: https://cdn.jsdelivr.net/npm/ramda@0.33.0/package.json
[ramda-site]: https://github.com/ramda/ramda
[ramda-src]: https://raw.githubusercontent.com/ramda/ramda/6269c51c4d20cd7639ee08ea9d7ea152c23b6e99/source/map.js
[ramda-time]: https://registry.npmjs.org/ramda
[remeda-map]: https://cdn.jsdelivr.net/npm/remeda@2.62.4/dist/map.js
[remeda-pipe]: https://cdn.jsdelivr.net/npm/remeda@2.62.4/README.md
[remeda-pkg]: https://cdn.jsdelivr.net/npm/remeda@2.62.4/package.json
[remeda-site]: https://github.com/remeda/remeda
[remeda-src]: https://raw.githubusercontent.com/remeda/remeda/b7d47c0acee6a7ae55f1e2312d275e50a0612e73/packages/remeda/src/map.ts
[remeda-time]: https://registry.npmjs.org/remeda
[replay]: https://github.com/Amebus/iterable-linq-utility/blob/main/docs/decisions/0004-re-runnable-deferred-chains.md
[sequency-site]: https://github.com/winterbe/sequency
[sequency-time]: https://registry.npmjs.org/sequency
[tree]: https://webpack.js.org/guides/tree-shaking/
[wu-site]: https://github.com/fitzgen/wu.js
[wu-time]: https://registry.npmjs.org/wu
