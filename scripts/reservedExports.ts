// api-extractor flattens `export { withValue as with }` into `export declare function with`,
// which is not valid TypeScript: a reserved word cannot name a declaration.

const reservedWords = new Set([
	'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default', 'delete', 'do', 'else', 'enum',
	'export', 'extends', 'false', 'finally', 'for', 'function', 'if', 'import', 'in', 'instanceof', 'new', 'null',
	'return', 'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var', 'void', 'while', 'with',
	'implements', 'interface', 'let', 'package', 'private', 'protected', 'public', 'static', 'yield', 'await'
]);

/**
 * Declares each function of `dts` named with a reserved word as `_<name>`, and exports it as `<name>` with an alias.
 */
export function exportReservedNames(dts: string): string {
	const renamed = new Set<string>();
	const content = dts.replace(/^export declare function (\w+)(?=[<(])/gm, (declaration, name: string) => {
		if (!reservedWords.has(name)) {
			return declaration;
		}
		renamed.add(name);
		return `declare function _${name}`;
	});
	const exports = [...renamed].map(name => `export { _${name} as ${name} };\n`).join('');
	return exports ? `${content}\n${exports}` : content;
}
