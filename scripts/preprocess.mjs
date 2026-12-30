/**
 * Runs PreprocessCountryData.ts with Vite, which understands TypeScript and the $lib alias.
 * It replaces vite-node, which does not work with every version of Vite.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Vite only to load the script, without a web server or file watching
const server = await createServer({
	root,
	configFile: false,
	appType: 'custom',
	logLevel: 'error',
	resolve: { alias: { $lib: path.join(root, 'src/lib') } },
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	optimizeDeps: { noDiscovery: true }
});

try {
	await server.ssrLoadModule('/scripts/PreprocessCountryData.ts');
} catch (error) {
	console.error('The data files were not created:', error);
	process.exitCode = 1; // Stops the build
} finally {
	await server.close();
}
