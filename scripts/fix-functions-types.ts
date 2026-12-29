// Fixes the declarations of the iterable-linq-utility/functions subpath bundled by api-extractor, and copies them for CommonJS. Run by `pnpm build`.
import { readFileSync, writeFileSync } from 'node:fs';

import { exportReservedNames } from './reservedExports.ts';

const dts = exportReservedNames(readFileSync('dist/functions.d.ts', 'utf8'));
writeFileSync('dist/functions.d.ts', dts);
writeFileSync('dist/functions.d.cts', dts);
