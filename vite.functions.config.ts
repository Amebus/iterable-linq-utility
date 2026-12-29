import { resolve } from 'path';
import { defineConfig } from 'vite';

// The raw functions of the iterable-linq-utility/functions subpath (ADR 0039):
// ESM one file per module, so that a bundler keeps only the functions used, and one CommonJS file.
// It runs after the build of the root (vite.config.ts), which empties dist.
// Its declarations are bundled by api-extractor (api-extractor.functions.json): vite-plugin-dts bundles the types file of package.json, the root.
export default defineConfig({
	build: {
		outDir: 'dist',
		emptyOutDir: false,
		lib: {
			entry: resolve(import.meta.dirname, 'src/functions/index.ts'),
		},
		rollupOptions: {
			output: [
				{ format: 'es', dir: 'dist/modules', preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' },
				{ format: 'cjs', dir: 'dist', entryFileNames: 'functions.cjs' },
			],
		},
	},
});
