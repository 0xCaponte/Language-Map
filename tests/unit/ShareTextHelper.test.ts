import { describe, expect, it } from 'vitest';
import { readFileSync } from 'fs';
import { getShareText, getTweetLength } from '../../src/lib/helpers/ShareTextHelper';
import { getLanguageCode } from '../../src/lib/helpers/LanguageCodes';

const allNames: string[] = JSON.parse(readFileSync('static/data/languageMap.json', 'utf8')).map(
	([name]: [string, unknown]) => name
);

describe('Share text', () => {
	it('names the languages after "speak"', () => {
		const text = getShareText(['english', 'spanish', 'haitian-creole'], '1,857,405,341', 121, '23');
		expect(text).toBe(
			"I can speak English, Spanish and Haitian Creole with 1,857,405,341 people in 121 countries - that's 23% of the world's population! 🌐🗺️🗣️ Explore where your languages connect you! #LanguageMap https://languagemap.world/?lang=en,es,ht by @0xCaponte"
		);
	});

	it('uses the singular for one country', () => {
		expect(getShareText(['khoisan'], '15', 1, '0.1')).toContain('speak Khoisan with 15 people in 1 country -');
	});

	it('uses the codes when the names are too long', () => {
		const names = [...allNames].sort((a, b) => b.length - a.length).slice(0, 5);
		const text = getShareText(names, '2,231,678,779', 130, '28');
		expect(text).toMatch(/speak [A-Z]+, [A-Z]+, [A-Z]+, [A-Z]+ & [A-Z]+ with/);
		expect(getTweetLength(text)).toBeLessThanOrEqual(280);
	});

	it('leaves the languages out when the codes are too long too', () => {
		const text = getShareText(allNames.slice(0, 40), '5,124,089,044', 128, '63');
		expect(text).toContain('I can speak with 5,124,089,044 people');
		expect(getTweetLength(text)).toBeLessThanOrEqual(280);
	});

	it('has a code for each language in the data', () => {
		expect(allNames.filter((name) => !getLanguageCode(name))).toEqual([]);
	});
});
