import { describe, expect, it } from 'vitest';
import { getLanguagePath, readLanguages } from '$lib/helpers/LanguageLinkHelper';
import { parseLanguageInput } from '$lib/helpers/LanguageInputHelper';
import { LanguageDataLoadingHelper } from '$lib/helpers/LanguageDataLoadingHelper';

const all = LanguageDataLoadingHelper.DEFAULT_LANGUAGES.map(String);

describe('Address with the selected languages', () => {
	it('uses the page of the language for one, and the home page for several', () => {
		expect(getLanguagePath([])).toBe('/');
		expect(getLanguagePath(['Spanish'])).toBe('/spanish');
		expect(getLanguagePath(['spanish', 'tok pisin'])).toBe('/?lang=es,tpi');
		expect(getLanguagePath(['sign language'])).toBe('/?lang=sign');
	});

	it('gives back every language of the site', () => {
		const path = getLanguagePath(all);
		const names = readLanguages(path.slice(1));
		const parsed = parseLanguageInput(names.map((name) => `${name}, `).join(''), all);
		expect(parsed.languages).toEqual(all.map((name) => name.toLowerCase()));
		expect(parsed.invalid).toEqual([]);
	});

	it('ignores spaces around a code', () => {
		expect(readLanguages('?lang=es,%20en')).toEqual(['spanish', 'english']);
		expect(readLanguages('?lang=es+,+en')).toEqual(['spanish', 'english']);
	});

	it('ignores everything that is not a language of the site', () => {
		expect(readLanguages('')).toEqual([]);
		expect(readLanguages('?lang=,es,,<b>english,constructor,__proto__,%00,%')).toEqual(['spanish']);
		expect(readLanguages('?lang=visit-my-site.com,<script>alert(1)</script>')).toEqual([]);
		expect(readLanguages(`?lang=${'es,x,'.repeat(100000)}`)).toEqual(['spanish']);
	});

	it('accepts codes and names, and keeps two languages with one code apart', () => {
		expect(readLanguages('?lang=ES,english,tok-pisin')).toEqual(['spanish', 'english', 'tok pisin']);
		expect(getLanguagePath(['persian', 'farsi'])).toBe('/?lang=fa,farsi');
	});

	it('opens the same language for each code or name on its own', () => {
		for (const name of all) {
			const search = getLanguagePath([name, 'spanish']).slice(1);
			const [first] = readLanguages(search);
			expect(parseLanguageInput(`${first}, `, all).languages).toEqual([name.toLowerCase()]);
		}
	});
});
