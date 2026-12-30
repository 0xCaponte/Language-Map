/**
 * Creates the data files of the site (static/data) from the files in src/lib/server/resources.
 *
 * Run it with "npm run preprocess". It also runs before the build, on the build machine. The site itself never reads from the disk,
 * because Cloudflare has none while the site runs: it serves the files created here.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import CountryDataLoader from '../src/lib/server/helpers/CountryDataLoader';
import type { CountryData } from '../src/lib/model/countryData';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const resources = path.join(root, 'src', 'lib', 'server', 'resources');
const output = path.join(root, 'static', 'data');

/**
 * Reads a JSON file from the resources
 *
 * @param name name of the file
 * @returns its content
 */
function read(name: string) {
	return JSON.parse(fs.readFileSync(path.join(resources, name), 'utf-8'));
}

/**
 * Stops the build when the data is incomplete, so that a mistake never reaches the site
 *
 * @param countries
 * @param world topo json of the map
 */
function validate(countries: CountryData[], world: any) {
	// The list of countries
	const names = new Set(countries.map((country) => country.name.common));
	const codes = new Set(countries.map((country) => country.ccn3));
	if (countries.length < 190) throw new Error(`Only ${countries.length} countries`);
	if (names.size !== countries.length || codes.size !== countries.length) {
		throw new Error('A country or its code appears twice');
	}

	// The data of each country
	for (const { name, ccn3, population, languages, unMember } of countries) {
		if (!ccn3 || !(population > 0) || !languages?.length) {
			throw new Error(`${name.common}: code, population or languages are missing`);
		}
		if (typeof unMember !== 'boolean') throw new Error(`${name.common}: unMember is not true or false`);
		if (new Set(languages.map(({ language }) => language?.toLowerCase())).size !== languages.length) {
			throw new Error(`${name.common}: a language appears twice`);
		}

		// A percentage is stored as a fraction: 0.5 is 50%
		for (const { language, percentage } of languages) {
			const isFraction = typeof percentage === 'number' && percentage >= 0 && percentage <= 1;
			if (!language || language.trim() !== language || !isFraction) {
				throw new Error(`${name.common}: wrong name or percentage for ${language}: ${percentage}`);
			}
		}
	}

	if (!world.objects?.countries?.geometries?.length) throw new Error('The map has no countries');
}

// Read and check the data
const countries: CountryData[] = read('countryData.json');
const world = read('countries-110m.json');
validate(countries, world);

// Group the data by country and by language
const loader = new CountryDataLoader();
loader.populateMaps(countries);

// Nothing is written unless everything above worked
const files = {
	'countryMap.json': Array.from(loader.countryMap.entries()),
	'languageMap.json': Array.from(loader.languageMap.entries()),
	'countries-110m.json': world
};
fs.mkdirSync(output, { recursive: true });
for (const [name, content] of Object.entries(files)) {
	fs.writeFileSync(path.join(output, name), JSON.stringify(content));
	console.log(`Created static/data/${name}`);
}
console.log(`Data ready: ${loader.countryMap.size} countries, ${loader.languageMap.size} languages`);
