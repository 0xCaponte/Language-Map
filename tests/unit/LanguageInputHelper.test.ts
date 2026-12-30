import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
	cleanInput,
	parseLanguageInput,
	suggestLanguages,
	isLanguage
} from '$lib/helpers/LanguageInputHelper';
import { OTHER_NAMES } from '$lib/helpers/LanguageNames';
import languageMap from '../../static/data/languageMap.json';

const names: string[] = JSON.parse(readFileSync('static/data/languageMap.json', 'utf-8')).map(
	([name]: [string]) => name
);
const parse = (input: string) => parseLanguageInput(input, names);

describe('parseLanguageInput', () => {
	it('splits languages by spaces and commas and removes duplicates', () => {
		expect(parse('english, spanish ENGLISH').languages).toEqual(['english', 'spanish']);
		expect(parse('english, spanish').formatted).toBe('English, Spanish ');
	});

	it('recognises every available language, also when typed with spaces', () => {
		for (const name of names) {
			expect(parse(name).languages).toEqual([name]);
			expect(parse(name.replace(/-/g, ' ')).languages).toEqual([name]);
			expect(parse(name.replace(/ /g, '_')).languages).toEqual([name]);
		}
	});

	it('keeps the longest name', () => {
		expect(parse('swiss german').languages).toEqual(['swiss german']);
		expect(parse('german swiss german').languages).toEqual(['german', 'swiss german']);
		expect(parse('swiss, german').languages).toEqual(['german']);
	});

	it('does not complete a name that starts a longer one', () => {
		expect(parse('tonga')).toMatchObject({
			languages: ['tonga'],
			pending: 'tonga',
			isAmbiguous: true,
			isComplete: false
		});
		expect(parse('tonga ')).toMatchObject({ isAmbiguous: false, isComplete: true });
		expect(parse('tongan')).toMatchObject({ languages: ['tongan'], isComplete: true });
	});

	it('does not report unfinished words as invalid', () => {
		expect(parse('english spa')).toMatchObject({ invalid: [], pending: 'spa', pendingStart: 8 });
		expect(parse('english tok ')).toMatchObject({ invalid: [], pending: 'tok', pendingStart: 8 });
		expect(parse('spa,').invalid).toEqual(['spa']);
		expect(parse('klingon').invalid).toEqual(['klingon']);
	});

	it('keeps unknown words in the tidy text so that the user can correct them', () => {
		expect(parse('englsh spanish').formatted).toBe('englsh, Spanish ');
	});

	it('handles empty input', () => {
		expect(parse(' , ')).toMatchObject({ languages: [], invalid: [], pending: '', formatted: '' });
	});
});

describe('suggestLanguages', () => {
	it('suggests by the start of any word, names that start with the text first', () => {
		expect(suggestLanguages('tok', names)).toEqual(['tok pisin']);
		expect(suggestLanguages('sign', names)[0]).toBe('sign language');
		expect(suggestLanguages('tonga', names)).toEqual(['tongan']);
		expect(suggestLanguages('', names)).toEqual([]);
	});
});

describe('isLanguage', () => {
	it('recognizes only complete names', () => {
		const names = ['tonga', 'tongan', 'sign_language'];
		expect(isLanguage('Tonga', names)).toBe(true);
		expect(isLanguage('sign language', names)).toBe(true);
		expect(isLanguage('tong', names)).toBe(false);
	});
});

describe('other names', () => {
	const all = (languageMap as unknown as [string, unknown][]).map(([name]) => name);

	it.each([
		['Español ', 'spanish'],
		['espanol ', 'spanish'],
		['Mandarin ', 'chinese'],
		['Tagalog ', 'filipino'],
		['हिन्दी ', 'hindi'],
		['Русский ', 'russian'],
		['tiếng việt ', 'vietnamese'],
		['bahasa indonesia ', 'indonesian']
	])('understands %s', (input, language) => {
		const parsed = parseLanguageInput(input, all);
		expect(parsed.languages).toEqual([language]);
		expect(parsed.invalid).toEqual([]);
	});

	it('adds a language once, and shows the name of the site', () => {
		const parsed = parseLanguageInput('deutsch, german, english ', all);
		expect(parsed.languages).toEqual(['german', 'english']);
		expect(parsed.formatted).toBe('German, English ');
	});

	it('suggests the language while its other name is typed', () => {
		expect(suggestLanguages('deu', all)).toEqual(['german']);
		expect(suggestLanguages('spa', all)).toEqual(['spanish']);
		expect(suggestLanguages('italian', all)).toEqual([]);
	});

	it('gives each name to one existing language, and never changes a name of the site', () => {
		const plain = (text: string) =>
			text
				.normalize('NFD')
				.replace(/[\u0300-\u036fʻ]/g, '')
				.toLowerCase()
				.replace(/[\s_-]+/g, ' ');
		const names = Object.values(OTHER_NAMES).flat().map(plain);

		expect(Object.keys(OTHER_NAMES).filter((name) => !all.includes(name))).toEqual([]);
		expect(new Set(names).size).toBe(names.length);
		// The start of a name must not already be another language
		const clash = Object.entries(OTHER_NAMES).flatMap(([language, others]) =>
			others.filter((other) =>
				all.some(
					(site) =>
						site !== language &&
						(plain(other).startsWith(plain(site)) || plain(site).startsWith(plain(other)))
				)
			)
		);
		expect(clash).toEqual([]);
	});
});

describe('pasted lists', () => {
	it('separates the languages at any usual separator', () => {
		const lists = [
			'German/Spanish',
			'German;Spanish',
			'German|Spanish',
			'German & Spanish',
			'German、Spanish',
			'German，Spanish',
			'German (Spanish)'
		];
		for (const list of lists) {
			expect(parse(`${cleanInput(list)},`).languages).toEqual(['german', 'spanish']);
			expect(parse(`${cleanInput(list)},`).invalid).toEqual([]);
		}
	});
});

describe('later word of a name', () => {
	it('is offered while it is typed, and wrong after a space', () => {
		expect(parse('english creole').pending).toBe('creole');
		expect(parse('english creole').invalid).toEqual([]);
		expect(parse('creole ').invalid).toEqual(['creole']);
		expect(suggestLanguages('pisin', names)).toContain('tok pisin');
	});

	it('does not delay a complete name', () => {
		expect(parse('german').isAmbiguous).toBe(false); // Swiss German
	});
});
