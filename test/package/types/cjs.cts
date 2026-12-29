// Type-checked against the built package (pnpm check:package), from CommonJS.
/* eslint-disable @typescript-eslint/no-require-imports -- the CommonJS import of TypeScript is the case under test */
import IterableLinq = require('iterable-linq-utility');
import F = require('iterable-linq-utility/functions');

export const subpath: number[] = F.collectToArray(F.map([1, 2], x => x * 2));
export const root: number[] = IterableLinq.Functions.collectToArray(IterableLinq.Functions.map([1, 2], x => x * 2));

// @ts-expect-error the values are numbers, not strings
export const wrong: string[] = F.collectToArray(F.map([1, 2], x => x * 2));
