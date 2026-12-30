/**
 * @fileoverview Parses the free text of the language bar into known languages.
 *
 * Multi-word names ("Tok Pisin", "Haitian-Creole") are recognised from the list of available
 * languages, whether the user separates the words with spaces, hyphens or underscores.
 * Other names ("Español", "Mandarin") count as the language they belong to, with or without accents.
 */

import { StringHelper } from './StringHelper';
import { OTHER_NAMES } from './LanguageNames';

export interface ParsedLanguageInput {
	/** Known languages, unique, in the order they were typed. */
	languages: string[];
	/** Finished words that match no language. */
	invalid: string[];
	/** Text still being typed at the end of the input. It is used for the suggestions. */
	pending: string;
	/** Position in the input at which the pending text starts. */
	pendingStart: number;
	/** The input ends with a known language that is also the start of a longer one (Tonga, Tongan). */
	isAmbiguous: boolean;
	/** The input ends with a complete language, so it is safe to tidy up the text. */
	isComplete: boolean;
	/** Tidy version of the input: "English, Tok pisin ". */
	formatted: string;
}

/** A word of the input, and where it is */
interface Word {
	text: string;
	start: number;
	segment: number;
}

const stringHelper = new StringHelper();

/**
 * Makes names comparable: lower case, no accents, and one space between words
 *
 * @param text
 * @returns the normalized text
 */
const normalize = (text: string): string =>
	text
		.normalize('NFD')
		.replace(/[\u0300-\u036fʻ]/g, '') // accents
		.toLowerCase()
		.replace(/[\s_-]+/g, ' ')
		.trim();

/**
 * Finds the other names of the available languages
 *
 * @param possibleLanguages
 * @returns pairs of other name and name used by the site
 */
function otherNames(possibleLanguages: string[]): [string, string][] {
	return possibleLanguages.flatMap((language) =>
		(OTHER_NAMES[language.toLowerCase()] ?? []).map((name): [string, string] => [
			normalize(name),
			language
		])
	);
}

/**
 * Removes the signs that are not part of a name, and turns other separators into commas
 *
 * @param text for example "German/Spanish; French!"
 * @returns for example "German,Spanish, French"
 */
export function cleanInput(text: string): string {
	return text
		.replace(/[;/|&+()、،，；]/g, ',')
		.replace(/[^\p{L}\p{M}\s,_-]/gu, '')
		.replace(/\s{2,}/g, ' ');
}

/**
 * Reads the text of the language bar, word by word
 *
 * @param input text typed by the user
 * @param possibleLanguages languages available on the site
 * @returns the languages found and the state of the text
 */
export function parseLanguageInput(
	input: string,
	possibleLanguages: string[]
): ParsedLanguageInput {
	// Every accepted name, with its language. The names used by the site win over other names.
	const known = new Map(
		[
			...otherNames(possibleLanguages),
			...possibleLanguages.map((name): [string, string] => [normalize(name), name])
		].map(([name, language]) => [name, language.toLowerCase()])
	);

	// Number of words of the longest name
	const longestName = Math.max(1, ...[...known.keys()].map((key) => key.split(' ').length));

	// Checks if the text is the start of a longer name
	const startsLongerName = (text: string) =>
		[...known.keys()].some((key) => key.length > text.length && key.startsWith(text));

	// Checks if a later word of a name starts with the text ("creole": Haitian Creole)
	const startsLaterWord = (text: string) =>
		[...known.keys()].some((key) => key.includes(` ${text}`));

	// Words, and the comma separated segment in which each one is. A name never spans two segments.
	const words: Word[] = [];
	let segment = 0;
	for (const match of input.matchAll(/,|[^\s,]+/g)) {
		if (match[0] === ',') segment++;
		else words.push({ text: match[0], start: match.index ?? 0, segment });
	}

	// Joins some words into one possible name
	const phrase = (from: number, count: number): string | null => {
		const slice = words.slice(from, from + count);
		if (slice.length < count || slice.some((word) => word.segment !== words[from].segment)) {
			return null;
		}
		return normalize(slice.map((word) => word.text).join(' '));
	};

	const endsWithComma = /,\s*$/.test(input);
	const endsWithSpace = /\s$/.test(input);

	// Result
	const languages: string[] = [];
	const invalid: string[] = [];
	const labels: string[] = [];
	let pending = '';
	let pendingStart = input.length;
	let isAmbiguous = false;
	let isComplete = false;

	// Adds a word to the tidy text, once
	const addLabel = (label: string) => {
		if (!labels.includes(label)) labels.push(label);
	};

	for (let i = 0; i < words.length; ) {
		// Longest known name that starts at this word
		let size = Math.min(longestName, words.length - i);
		let name: string | undefined;
		for (; size > 0; size--) {
			const candidate = phrase(i, size);
			name = candidate ? known.get(candidate) : undefined;
			if (name) break;
		}

		// The rest of the input can still become a (longer) name
		const rest = endsWithComma ? null : phrase(i, words.length - i);
		const isUnfinished =
			rest !== null &&
			(startsLongerName(endsWithSpace ? `${rest} ` : rest) ||
				(!name && !endsWithSpace && startsLaterWord(rest))) &&
			(!name || i + size === words.length);

		// Offer suggestions for it
		if (isUnfinished) {
			pending = rest;
			pendingStart = words[i].start;
		}

		if (name) {
			// Known language: continue after its last word
			if (!languages.includes(name)) languages.push(name);
			addLabel(stringHelper.capitalize(name));
			i += size;
			isComplete = i === words.length && !isUnfinished;
			isAmbiguous = isUnfinished;
		} else if (isUnfinished) {
			// The user is still typing the last name
			break;
		} else {
			// No language has this name
			if (!invalid.includes(words[i].text)) invalid.push(words[i].text);
			addLabel(words[i].text);
			i++;
		}
	}

	return {
		languages,
		invalid,
		pending,
		pendingStart,
		isAmbiguous,
		isComplete,
		formatted: labels.length ? `${labels.join(', ')} ` : ''
	};
}

/**
 * Languages to suggest for the text being typed: first the names that start with it,
 * then the names in which another word starts with it ("creole", "sign"),
 * then the languages with another name that starts with it ("deu": German).
 *
 * @param pending text being typed
 * @param possibleLanguages
 * @returns names of the languages, without repetitions
 */
export function suggestLanguages(pending: string, possibleLanguages: string[]): string[] {
	const term = normalize(pending);
	if (!term) return [];

	const starts: string[] = [];
	const contains: string[] = [];
	for (const language of possibleLanguages) {
		const name = normalize(language);
		if (name === term) continue; // Already complete

		if (name.startsWith(term)) starts.push(language);
		else if (name.includes(` ${term}`)) contains.push(language);
	}

	// Other names, without languages whose main name is already complete
	const others = otherNames(possibleLanguages)
		.filter(([name]) => name !== term && name.startsWith(term))
		.map(([, language]) => language)
		.filter((language) => normalize(language) !== term); // Italian, Italiano
	return [...new Set([...starts, ...contains, ...others])];
}

/**
 * Checks if the text is the complete name of a language
 *
 * @param text
 * @param possibleLanguages
 * @returns true if it is
 */
export function isLanguage(text: string, possibleLanguages: string[]): boolean {
	const term = normalize(text);
	return (
		possibleLanguages.some((language) => normalize(language) === term) ||
		otherNames(possibleLanguages).some(([name]) => name === term)
	);
}
