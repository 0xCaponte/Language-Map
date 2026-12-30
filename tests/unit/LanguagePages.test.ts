import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { LanguageDataLoadingHelper } from '../../src/lib/helpers/LanguageDataLoadingHelper';

describe('Language pages', () => {
	it('has one page for each language in the data', () => {
		const data: [string, unknown][] = JSON.parse(readFileSync('static/data/languageMap.json', 'utf8'));
		const inData = data.map(([name]) => name.replaceAll(' ', '_')).sort();
		const pages = LanguageDataLoadingHelper.DEFAULT_LANGUAGES.map((name) => name.toLowerCase()).sort();

		expect(pages).toEqual(inData);
	});
});
