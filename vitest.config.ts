import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		// The benches and the package specs run the built bundles, as users do.
		// The aliases are exact: a string alias would also match the subpaths of the package.
		alias: [
			{ find: /^@\//, replacement: `${resolve(import.meta.dirname, 'src')}/` },
			{ find: /^iterable-linq-utility$/, replacement: resolve(import.meta.dirname, 'dist/iterable-linq-utility.js') },
			{ find: /^iterable-linq-utility\/functions$/, replacement: resolve(import.meta.dirname, 'dist/modules/functions/index.js') }
		]
	},
	test: {
		coverage: {
			provider: 'istanbul',
			// the library only: the scripts of the repository are tested, but they are not published
			include: ['src/**'],
			// lcov is the report uploaded to Codecov by the CI
			reporter: ['text', 'json', 'html', 'lcov'],
			// every line and branch of the library is tested: test:coverage, and so the build check, fails below (ADR 0019)
			thresholds: { 100: true },
			clean: true
		}
	},
});
