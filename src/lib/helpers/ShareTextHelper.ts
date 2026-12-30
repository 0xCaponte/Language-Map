/**
 * @fileoverview Text of the share button, with the selected languages when they fit.
 */

import { getLanguageCode } from './LanguageCodes';
import { getLanguagePath } from './LanguageLinkHelper';

// X counts every link as 23 characters, whatever its length
const MAX_LENGTH = 280;
const LINK = 'https://languagemap.world';
const LINK_LENGTH = 23;

/**
 * Calculates the length as X counts it: a link is 23, an emoji is 2
 *
 * @param text
 * @returns number of characters
 */
export function getTweetLength(text: string): number {
	// Without the link and without the invisible character that some emojis have
	const characters = [...text.replace(/https:\/\/\S+/, '').replaceAll('\uFE0F', '')];
	return characters.reduce((sum, char) => sum + (char.codePointAt(0)! > 4351 ? 2 : 1), LINK_LENGTH);
}

/**
 * Writes a name as in a sentence, for example "Haitian Creole"
 *
 * @param languageName
 * @returns the name with spaces and capital letters
 */
function getDisplayName(languageName: string): string {
	return languageName
		.split(/[ _-]/)
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ');
}

/**
 * Joins the items as a list in a sentence: A, B and C
 *
 * @param items
 * @param lastSeparator word or sign before the last item
 * @returns the list as text
 */
function joinList(items: string[], lastSeparator: string): string {
	return items.length < 2
		? items.join('')
		: `${items.slice(0, -1).join(', ')} ${lastSeparator} ${items[items.length - 1]}`;
}

/**
 * Names the selected languages in the text. If the text is too long, it uses their codes,
 * and if that is still too long, it leaves the languages out. The link always opens the map with them.
 *
 * @param languageNames
 * @param speakers number of people, formatted
 * @param countries number of countries
 * @param worldPercentage percentage of the world population, formatted
 * @returns text for the tweet
 */
export function getShareText(
	languageNames: string[],
	speakers: string,
	countries: number,
	worldPercentage: string
): string {
	const countryText = countries === 1 ? 'country' : 'countries';
	const link = `${LINK}${languageNames.length ? getLanguagePath(languageNames) : ''}`;
	const buildText = (languages: string) =>
		`I can speak ${languages}with ${speakers} people in ${countries} ${countryText} - that's ${worldPercentage}% of the world's population! 🌐🗺️🗣️ Explore where your languages connect you! #LanguageMap ${link} by @0xCaponte`;

	// Full names first, then codes. Two names can share one code (Persian, Farsi).
	const names = languageNames.map(getDisplayName);
	const codes = [...new Set(languageNames.map((name) => getLanguageCode(name) ?? getDisplayName(name)))];
	const options = [`${joinList(names, 'and')} `, `${joinList(codes, '&')} `];

	// First option that fits in a tweet
	const fitting = options.map(buildText).find((text) => getTweetLength(text) <= MAX_LENGTH);

	return fitting ?? buildText('');
}
