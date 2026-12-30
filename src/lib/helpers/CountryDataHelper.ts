/**
 * @fileoverview Helper Class with functions to summarize the information of the selected languages.
 */

import type Country from '$lib/model/country';
import Language from '$lib/model/language';
import Statistics from '$lib/model/statistics';

// Two names with one number in the data, because they are the same people in that country
const SAME_SPEAKERS: Record<string, string> = {
	farsi: 'persian',
	'swiss german': 'german',
	malay: 'indonesian'
};

/**
 * Estimates the share of a country that speaks at least one of the languages.
 *
 * The data does not say who is bilingual: multiply the shares of people who do not speak each
 * language. That gives the share that speaks none, and the rest speaks at least one.
 * Example: 75% and 70% -> 25% x 30% = 7.5% speak neither -> 92.5% speak at least one.
 * Languages with the same speakers (SAME_SPEAKERS) count as one, with the larger share.
 *
 * @param country
 * @param languageNames
 * @returns from 0 to 1
 */
export function getShareOfSpeakers(country: Country, languageNames: string[]): number {
	const shares = new Map<string, number>();

	languageNames.forEach((languageName) => {
		const name = languageName.toLowerCase();
		const share =
			country.languages.find(({ language }) => language.toLowerCase() === name)?.percentage ?? 0;

		// Languages with the same speakers share one entry, which keeps the larger share
		const speakers = SAME_SPEAKERS[name] ?? name;
		shares.set(speakers, Math.max(share, shares.get(speakers) ?? 0));
	});

	return 1 - [...shares.values()].reduce((none, share) => none * (1 - share), 1);
}

export class CountryDataHelper {
	/**
	 * Filters the countries of a language based on the UN membership statud desired.
	 *
	 * @param languages
	 * @param unMember
	 * @returns
	 */
	public getFilteredCountries(languages: Language[], unMember: boolean): Language[] {
		let filteredData: Language[] = [];

		languages.forEach((language) => {
			
			// Filter countries based on unMember parameter
			let filteredCountries = language.countries.filter((country) => country.unMember === unMember);
			
			let statistics = new Statistics(language.statistics);
			let newLanguage = new Language(language.name, statistics, filteredCountries);
			filteredData.push(newLanguage);
		});

		return filteredData;
	}

	/**
	 * Add up all the countries and speakers of the input languages.
	 *
	 * A person who speaks several of the languages counts once, see getShareOfSpeakers.
	 *
	 * @param languages
	 * @returns
	 */
	public getLanguageSummary(languages: Language[]): Language {
		// By name: each language has its own copy of the country
		const uniqueCountries = new Map<string, Country>();
		languages.forEach((language) =>
			language.countries.forEach((country) => uniqueCountries.set(country.commonName, country))
		);

		const names = languages.map((language) => language.name);
		const countries = [...uniqueCountries.values()];
		const unCountries = countries.filter((country) => country.unMember);

		// People in several countries who speak at least one of the languages
		const countSpeakers = (list: Country[]) =>
			list.reduce((sum, country) => sum + country.population * getShareOfSpeakers(country, names), 0);

		const languageStatistics: Statistics = new Statistics(
			countSpeakers(unCountries),
			unCountries.length,
			countSpeakers(countries),
			countries.length
		);

		return new Language('Totals', languageStatistics, countries);
	}
}
