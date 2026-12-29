// Type-checked against the built package (pnpm check:package): the imports resolve through the exports of package.json.
import { Functions, from } from 'iterable-linq-utility';
import * as F from 'iterable-linq-utility/functions';
import { collectToArray, map, with as withValue } from 'iterable-linq-utility/functions';

export const subpath: number[] = collectToArray(map([1, 2], x => x * 2));
export const namespace: number[] = F.collectToArray(F.filter([1, 2], x => x > 1));
export const root: number[] = Functions.collectToArray(Functions.map([1, 2], x => x * 2));
export const replaced: number[] = collectToArray(withValue([1, 2], 0, 3));
export const chain: number[] = from([1, 2]).map(x => x * 2).collectToArray();

// @ts-expect-error the values are numbers, not strings
export const wrong: string[] = collectToArray(map([1, 2], x => x * 2));
