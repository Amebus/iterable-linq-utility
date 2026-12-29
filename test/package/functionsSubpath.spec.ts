import { createRequire } from 'module';
import { describe, expect, test } from 'vitest';

import * as Source from '@/functions';
import { from, isIterableLinq } from 'iterable-linq-utility';
import * as Subpath from 'iterable-linq-utility/functions';

// These specs run on the built package (pnpm build), as its users do.
const require = createRequire(import.meta.url);

describe('iterable-linq-utility/functions', () => {
	test('exports every raw function', () => {
		expect(Object.keys(Subpath).sort()).toEqual(Object.keys(Source).sort());
	});

	test('works from ESM', () => {
		const { collectToArray, filter, map } = Subpath;
		expect(collectToArray(filter(map([1, 2, 3], x => x * 2), x => x > 2))).toEqual([4, 6]);
	});

	test('works from CommonJS', () => {
		const Cjs = require('iterable-linq-utility/functions') as typeof Source;
		expect(Object.keys(Cjs).sort()).toEqual(Object.keys(Source).sort());
		expect(Cjs.collectToArray(Cjs.filter(Cjs.map([1, 2, 3], x => x * 2), x => x > 2))).toEqual([4, 6]);
	});
});

describe('iterable-linq-utility', () => {
	test('the root bundle keeps the chain brand', () => {
		expect(isIterableLinq(from([1]))).toBe(true);
	});
});
