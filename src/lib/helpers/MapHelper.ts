/**
 * @fileoverview Helper Class to perform multiple map related functions and logic
 */

import type Language from '$lib/model/language';
import { feature, mesh } from 'topojson-client';
import { ColoringHelper } from './ColoringHelper';
import { StringHelper } from './StringHelper';

export class MapHelper {
	/**
	 * Fetches the topo json of the world map, a static file of the site
	 *
	 * @param url
	 * @returns
	 */
	public static async fetchMapData(url = '/data/countries-110m.json') {
		const response = await fetch(url);
		if (!response.ok) throw new Error(`Failed to load the map: ${response.status}`);
		return await response.json();
	}

	/**
	 * Given the world topo json data it creates the country data.
	 * By default antartica is also included but that can be cahgned acording to the desired output map.
	 *
	 * @param world
	 * @param condensedVersion
	 * @returns
	 */
	public static processCountries(world: any, condensedVersion: boolean = false) {
		let countries: any = feature(world, world.objects.countries);
		countries = countries.features;

		if (condensedVersion) {
			// Filter out Antarctica (id '010')
			countries = countries.filter((country: { id: string }) => country.id !== '010');
		}

		return countries;
	}

	/**
	 * Given the world topo json data it creates the data for the borders between the countries.
	 *
	 * @param world
	 * @param condensedVersion
	 * @returns
	 */
	public static processBorders(world: any, condensedVersion: boolean = false) {
		const excludedIds = ['010']; // IDs for Antarctica ('010')

		const filteredGeometries = world.objects.countries.geometries.filter((geo: any) => {
			return !condensedVersion || !excludedIds.includes(geo.id);
		});

		const countriesCondensed: any = {
			...world.objects.countries,
			geometries: filteredGeometries
		};

		return mesh(world, countriesCondensed, (a: any, b: any) => a !== b);
	}
	/**
	 * Recalculates the colors of all countries based on the selected languages
	 */
	public static updateCountries(countries: any, languages: Language[]) {
		if (!countries) return; // Ensure data is loaded before attempting to update

		countries = countries.map((country: { id: string }) => ({
			...country,
			fill: this.getCountryFillColor(country.id, languages)
		}));
	}

	/**
 * Get the color to be used to fill the country
 */
	public static getCountryFillColor(countryId: string, languages: Language[]) {
		// Default for empty languages
		if (!languages || languages.length === 0) {
			return ColoringHelper.getDefaultColor();
		}

		// Check normal language-country relationships
		let countryInLanguages = languages.some((language: Language) =>
			language.hasCountryById(countryId)
		);

		// Handle special cases (like Taiwan for Chinese)
		if (!countryInLanguages) {
			countryInLanguages = this.handleSpecialMapCases(countryId, languages);
		}

		return countryInLanguages
			? ColoringHelper.getColorByCountryId(countryId)
			: ColoringHelper.getDefaultColor();
	}

	/**
	 * Name of a country for screen readers, with the selected languages that people speak there
	 *
	 * @param countryId
	 * @param name of the country
	 * @param languages selected languages
	 * @returns for example "Canada: English, French"
	 */
	public static getCountryLabel(countryId: string, name: string, languages: Language[]): string {
		const spoken = languages
			.filter((language) => language.hasCountryById(countryId))
			.map((language) => new StringHelper().capitalize(language.name));
		return spoken.length ? `${name}: ${spoken.join(', ')}` : name;
	}

	/**
	 * Handles special cases for map display only
	 * For example: Taiwan should be colored when Chinese is selected
	 */
	private static handleSpecialMapCases(countryId: string, languages: Language[]): boolean {

		// Taiwan's country ID in the map data
		const taiwanId = '158';

		if (countryId === taiwanId) {

			// Check if any Chinese languages are selected
			return languages.some(lang =>
				['chinese', 'mandarin', 'cantonese'].includes(lang.name.toLowerCase())
			);
		}

		return false;
	}
}
