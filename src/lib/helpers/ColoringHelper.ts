import type Language from '$lib/model/language';
import { get } from 'svelte/store';
import { languageColors, countryColors } from '$lib/store';

const baseColors = [
	'#1976D2', // Blue
	'#FDD835', // Yellow
	'#D32F2F', // Red
	'#32B600', // Green
	'#A6A6ED', // Lavender
	'#F57C00', // Orange
	'#00BCD4', // Cyan
	'#E91E96', // Hot Pink
	'#827717', // Olive
	'#9E9E9E', // Grey
	'#FF5722', // Deep Orange
	'#009688', // Teal
	'#795548', // Brown
	'#3F51B5', // Indigo
	'#8BC34A', // Light Green
	'#FBC02D' // Yellow
];

// Strength of the color where almost nobody speaks the language, so that it is still visible
const MIN_STRENGTH = 0.25;

export class ColoringHelper {
	/**
	 * Populates the stored maps with the colors assigned to each language and country.
	 * Languages get their color in the order they were typed. A country gets the color of the
	 * selected language that most people speak there, or of the first one if they are equal.
	 * The more people speak it, the stronger is the color.
	 *
	 * @param languages
	 */
	public static assignColors(languages: Language[]): void {
		const countryMapping = new Map<string, string>();
		const laguageMapping = new Map<string, string>();
		const highestShare = new Map<string, number>();

		languages.forEach((language, index) => {
			const color = this.getLanguageColorByIndex(index);

			laguageMapping.set(language.name, color);

			language.countries.forEach((country) => {
				if (!country.countryId) return;

				// Share of the population that speaks this language
				const name = language.name.toLowerCase();
				const share =
					country.languages?.find((spoken) => spoken.language.toLowerCase() === name)?.percentage ??
					1;

				// Another selected language has more speakers, or as many and was typed before
				if (share <= (highestShare.get(country.countryId) ?? -1)) return;
				highestShare.set(country.countryId, share);
				countryMapping.set(
					country.countryId,
					this.mixWithWhite(color, this.getStrength(share))
				);
			});
		});

		languageColors.set(laguageMapping);
		countryColors.set(countryMapping);
	}

	/**
	 * Returns the color assigned to this language or the default color if the language is not mapped
	 *
	 * @param languageName
	 * @returns
	 */
	public static getColorByLanguageName(languageName: string): string {
		const currentLanguageColors = get(languageColors);
		return currentLanguageColors.get(languageName) || this.getDefaultColor();
	}

	/**
	 * Returns the color assigned to this country or the default color if the country is not mapped
	 *
	 * @param countryId
	 * @returns
	 */
	public static getColorByCountryId(countryId: string): string {
		const currentCountryColorMapping = get(countryColors);
		return currentCountryColorMapping.get(countryId) || this.getDefaultColor();
	}


	/**
	 * Returns the default color for a country in the map
	 *
	 * @returns
	 */
	public static getDefaultColor(): string {
		return 'none';
	}
	

	/**
	 * Calculates how strong the color of a country is. The square root makes small shares visible:
	 * 2% gives 0.36, 10% gives 0.49, 50% gives 0.78 and 100% gives 1.
	 *
	 * @param share part of the population that speaks the language, from 0 to 1
	 * @returns from MIN_STRENGTH to 1
	 */
	public static getStrength(share: number): number {
		return MIN_STRENGTH + (1 - MIN_STRENGTH) * Math.sqrt(share);
	}

	/**
	 * Mixes a color with white. It looks like transparency, but nothing shines through a dot.
	 *
	 * @param color for example #1976D2
	 * @param strength from 0 (white) to 1 (the color)
	 * @returns the mixed color
	 */
	public static mixWithWhite(color: string, strength: number): string {
		const channels = [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
		const mixed = channels.map((channel) => Math.round(255 + (channel - 255) * strength));
		return `#${mixed.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
	}

	/**
	 * Returns the pre-defined color asigned to this index or to its module
	 *
	 * @param index
	 * @returns
	 */
	private static getLanguageColorByIndex(index: number): string {
		return baseColors[index % baseColors.length];
	}
}
