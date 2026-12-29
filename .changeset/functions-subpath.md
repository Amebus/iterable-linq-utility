---
"iterable-linq-utility": minor
---

The raw functions can be imported from `iterable-linq-utility/functions`, as in `import { map, filter } from 'iterable-linq-utility/functions'`, from ESM and CommonJS: a bundler keeps only the functions used, while `Functions` from the root is unchanged (#89).
