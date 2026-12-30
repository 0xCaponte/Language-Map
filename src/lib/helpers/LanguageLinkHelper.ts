/**
 * @fileoverview Address that keeps the selected languages, so that it can be shared or saved.
 *
 * One language uses its own page: /spanish
 * Several languages use the home page, with short codes: /?lang=es,en
 */

import { getLanguageByCode, getLanguageByName, getLanguageCode } from './LanguageCodes';

const PARAMETER = 'lang';

/**
 * Writes a language for the address: its code, or its name if the code opens another language
 *
 * @param languageName
 * @returns for example es, or farsi, because fa is Persian
 */
function toAddress(languageName: string): string {
	const name = languageName.toLowerCase();
	const code = getLanguageCode(name)?.toLowerCase();
	return code && getLanguageByCode(code) === name ? code : name.replaceAll(' ', '-');
}

/**
 * Builds the address for the selected languages
 *
 * @param languageNames
 * @returns path of the site, for example /?lang=es,en
 */
export function getLanguagePath(languageNames: string[]): string {
	if (languageNames.length === 0) return '/';

	// One language has its own page, unless its name has a space
	const [first] = languageNames;
	if (languageNames.length === 1 && !first.includes(' ')) return `/${first.toLowerCase()}`;

	return `/?${PARAMETER}=${languageNames.map(toAddress).join(',')}`;
}

/**
 * Reads the languages of an address. It accepts codes and names.
 * Anyone can write a link, so everything that is not a language of the site is ignored.
 *
 * @param search part of the address after the path, for example ?lang=es,en
 * @returns names of the languages, each one once
 */
export function readLanguages(search: string): string[] {
	const value = new URLSearchParams(search).get(PARAMETER) ?? '';
	const names = value
		.split(',')
		.map((text) => text.trim())
		.map((text) => getLanguageByCode(text) ?? getLanguageByName(text))
		.filter((name): name is string => name !== undefined);

	return [...new Set(names)];
}
