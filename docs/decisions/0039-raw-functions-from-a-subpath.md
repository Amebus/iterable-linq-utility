# The raw functions are published from a subpath

* Status: accepted
* Deciders: Amebus
* Date: 2026-12-29

Technical Story: https://github.com/Amebus/iterable-linq-utility/issues/89

Amends: [ADR 0010](0010-package-formats-and-type-declarations.md)

## Context and Problem Statement

[ADR 0010](0010-package-formats-and-type-declarations.md) publishes one entry point: an ESM bundle and a UMD bundle of `src/index.ts`. A user who needs a few raw functions imports them through `Functions` and gets the whole library, the chain included: the bundle is a single file, and the chain defines its brand on its prototype at import, so no bundler can drop anything. Measured on a bundle that uses `map`, `filter` and `collectToArray`, `Functions` from the root costs 10.2 to 11.4 KB gzip with esbuild, rollup and webpack.

How should the raw functions be published, so that a user imports them as they are and the bundle carries only the functions used?

## Decision Drivers

* A bundler keeps only the functions used
* The functions stay as they are: data-first, no new form
* The root entry does not change for its current users
* Types resolve under every module resolution of ADR 0010, `node10` included, checked by `pnpm check:package`

## Considered Options

* A: do nothing, the raw functions only through `Functions`
* B: one subpath, `iterable-linq-utility/functions`
* C: the subpath, plus one subpath per function (`iterable-linq-utility/functions/map`), as lodash-es does

## Decision Outcome

Chosen option: "B: one subpath, `iterable-linq-utility/functions`".

* `package.json` `exports["./functions"]`: `import` serves `dist/modules/functions/index.js` with `dist/functions.d.ts`, `require` serves `dist/functions.cjs` with `dist/functions.d.cts`. `typesVersions` maps `functions` to `dist/functions.d.ts` for `node10`, which ignores `exports`.
* `vite.functions.config.ts` builds `src/functions/index.ts` after the root: ESM with one file per module (`preserveModules`) under `dist/modules/`, and one CommonJS file. api-extractor (`api-extractor.functions.json`) bundles its declarations, emitted by `tsconfig.types.json`, into `dist/functions.d.ts`; `scripts/fix-functions-types.ts` declares the functions named with a reserved word (`with`) under another name exported with an alias, and copies the file to `.d.cts`.
* `sideEffects` lists only the two root bundles: the modules of `src/functions`, `src/iterators` and `src/utils` run nothing at import.
* The root entry, its UMD global `IterableLinq` and `Functions` are unchanged.
* `test/package/` checks the built package: the subpath exports every function of `src/functions/index.ts` and works through `import` and `require`, and `pnpm check:package` type-checks a consumer of both entry points against the published declarations, from ESM and CommonJS.

### Positive Consequences

* The same bundle that cost 10.2 to 11.4 KB gzip through `Functions` costs 0.9 to 1.1 KB through the subpath, with esbuild, rollup and webpack, with a named import or with `import * as`
* The subpath exports the functions as they are, so any style of composition is up to the user
* A user of the root sees no change

### Negative Consequences

* The internals (`src/iterators`, `src/utils`) are published twice: in the root bundles and in `dist/modules/`. A project that imports both entry points carries both copies, and an iterable created by one copy (a `sort`, a `memoize`, a `materialize`) is not recognised by the `instanceof` checks of the other: the result is the same, without the shortcut
* A function can be imported alone only through a bundler that removes unused modules; without a bundler the whole subpath is loaded
* The build has a second Vite configuration and a second bundling of the declarations, outside `vite-plugin-dts`, which bundles the declaration file named by `types` in `package.json`, the root's; api-extractor writes a function exported as a reserved word as an invalid declaration, which a script of the build corrects

## Pros and Cons of the Options

### A: do nothing

* Good, because the build and the package stay as they are
* Bad, because a user of a few functions carries the whole library

### B: one subpath

* Good, because with a bundler it gives the same result as C
* Good, because `exports` gains one entry, checked by arethetypeswrong like the root
* Bad, because without a bundler the whole subpath is loaded

### C: one subpath per function

* Good, because a single function can be imported without a bundler
* Bad, because every function is an entry point to build, declare and check
* Bad, because it adds no size gain over B with a bundler
