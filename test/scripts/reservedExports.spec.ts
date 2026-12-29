import { describe, expect, test } from 'vitest';

import { exportReservedNames } from '../../scripts/reservedExports.ts';

describe('exportReservedNames', () => {

	test('declares a function named with a reserved word under another name and exports it with an alias', () => {
		const dts = [
			'export declare function with<T>(iterable: Iterable<T>, index: number, value: T): Iterable<T>;',
			''
		].join('\n');
		expect(exportReservedNames(dts)).toBe([
			'declare function _with<T>(iterable: Iterable<T>, index: number, value: T): Iterable<T>;',
			'',
			'export { _with as with };',
			''
		].join('\n'));
	});

	test('renames every overload and exports the name once', () => {
		const dts = [
			'export declare function delete(a: number): void;',
			'export declare function delete(a: string): void;',
			''
		].join('\n');
		expect(exportReservedNames(dts)).toBe([
			'declare function _delete(a: number): void;',
			'declare function _delete(a: string): void;',
			'',
			'export { _delete as delete };',
			''
		].join('\n'));
	});

	test('leaves the other declarations as they are', () => {
		const dts = [
			'export declare function map<T>(iterable: Iterable<T>): Iterable<T>;',
			'export declare function without(): void;',
			' * Array.from(Functions.with([1, 2, 3], 1, 20));',
			''
		].join('\n');
		expect(exportReservedNames(dts)).toBe(dts);
	});
});
