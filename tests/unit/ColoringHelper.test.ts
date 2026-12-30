import { describe, test, expect, beforeEach } from 'vitest';
import { ColoringHelper } from '$lib/helpers/ColoringHelper';
import { mockLanguages } from './mockData';
import { get } from 'svelte/store';
import { languageColors, countryColors } from '$lib/store';
import languageMap from '../../static/data/languageMap.json';

// Color of a country in which this share of the people speaks the language
const shade = (color: string, share: number) =>
	ColoringHelper.mixWithWhite(color, ColoringHelper.getStrength(share));

type MinimalLanguage = {
        name: string;
        countries: { countryId: string }[];
};

describe('ColoringHelper', () => {
	beforeEach(() => {
		// Reset the Svelte stores before each test
		languageColors.set(new Map());
		countryColors.set(new Map());
	});

        describe('assignColors', () => {
                test('should assign colors from baseColors to languages and countries', () => {
                        // Call the method we're testing
                        ColoringHelper.assignColors(mockLanguages);

			// Get the current values from the stores
			const currentLanguageColors = get(languageColors);
			const currentCountryColors = get(countryColors);

			// Verify languages have been assigned colors
			expect(currentLanguageColors.size).toBe(3); // english, spanish, chinese
			expect(currentLanguageColors.get('english')).toBe('#1976D2'); // First color in baseColors
			expect(currentLanguageColors.get('spanish')).toBe('#FDD835'); // Second color
			expect(currentLanguageColors.get('chinese')).toBe('#D32F2F'); // Third color

			// Verify countries have been assigned colors based on their language
			expect(currentCountryColors.size).toBe(5); // US, UK, Spain, Mexico, Taiwan

			// English-speaking countries should have the English color
			expect(currentCountryColors.get('840')).toBe(shade('#1976D2', 0.9)); // US 
			expect(currentCountryColors.get('826')).toBe(shade('#1976D2', 0.98)); // UK

			// Spanish-speaking countries should have the Spanish color
			expect(currentCountryColors.get('724')).toBe(shade('#FDD835', 0.99)); // Spain
			expect(currentCountryColors.get('484')).toBe(shade('#FDD835', 0.95)); // Mexico

			// Chinese-speaking country should have the Chinese color
			expect(currentCountryColors.get('158')).toBe(shade('#D32F2F', 0.95)); // Taiwan
		});

                test('should handle empty language array', () => {
                        // Call with empty array
                        ColoringHelper.assignColors([]);

                        // Verify stores are empty
                        const currentLanguageColors = get(languageColors);
                        const currentCountryColors = get(countryColors);

                        expect(currentLanguageColors.size).toBe(0);
                        expect(currentCountryColors.size).toBe(0);
                });

                test('should reuse palette colors predictably when languages exceed the base list', () => {
                        const extendedLanguages: MinimalLanguage[] = Array.from({ length: 18 }, (_, index) => ({
                                name: `language-${index}`,
                                countries: [{ countryId: `${1000 + index}` }]
                        }));

                        ColoringHelper.assignColors(extendedLanguages as any);

                        const currentLanguageColors = get(languageColors);
                        const currentCountryColors = get(countryColors);

                        expect(currentLanguageColors.size).toBe(18);
                        expect(currentCountryColors.size).toBe(18);
                        const firstColor = currentLanguageColors.get('language-0');
                        const seventeenthColor = currentLanguageColors.get('language-16');
                        expect(firstColor).toBeDefined();
                        expect(seventeenthColor).toBe(firstColor);
                });

                test('should replace previous assignments when called multiple times', () => {
                        const extendedLanguages: MinimalLanguage[] = Array.from({ length: 5 }, (_, index) => ({
                                name: `temporary-${index}`,
                                countries: [{ countryId: `${900 + index}` }]
                        }));

                        ColoringHelper.assignColors(extendedLanguages as any);
                        ColoringHelper.assignColors(mockLanguages);

                        const currentLanguageColors = get(languageColors);
                        const currentCountryColors = get(countryColors);

                        expect(currentLanguageColors.size).toBe(3);
                        expect(currentLanguageColors.has('temporary-0')).toBe(false);
                        expect(currentCountryColors.size).toBe(5);
                        expect(currentCountryColors.has('900')).toBe(false);
                });
        });

	describe('getColorByLanguageName', () => {
		test('should return correct color for existing languages', () => {
			// Setup by assigning colors
			ColoringHelper.assignColors(mockLanguages);

			// Test each language
			expect(ColoringHelper.getColorByLanguageName('english')).toBe('#1976D2');
			expect(ColoringHelper.getColorByLanguageName('spanish')).toBe('#FDD835');
			expect(ColoringHelper.getColorByLanguageName('chinese')).toBe('#D32F2F');
		});

		test('should return default color for non-existent language', () => {
			// Setup by assigning colors
			ColoringHelper.assignColors(mockLanguages);

			// Test non-existent language
			expect(ColoringHelper.getColorByLanguageName('french')).toBe('none');
		});
	});

	describe('getColorByCountryId', () => {
		test('should return correct color for existing countries', () => {
			// Setup by assigning colors
			ColoringHelper.assignColors(mockLanguages);

			// Test each country
			expect(ColoringHelper.getColorByCountryId('840')).toBe(shade('#1976D2', 0.9)); // US
			expect(ColoringHelper.getColorByCountryId('826')).toBe(shade('#1976D2', 0.98)); // UK
			expect(ColoringHelper.getColorByCountryId('724')).toBe(shade('#FDD835', 0.99)); // Spain
			expect(ColoringHelper.getColorByCountryId('484')).toBe(shade('#FDD835', 0.95)); // Mexico
			expect(ColoringHelper.getColorByCountryId('158')).toBe(shade('#D32F2F', 0.95)); // Taiwan
		});

		test('should return default color for non-existent country', () => {
			// Setup by assigning colors
			ColoringHelper.assignColors(mockLanguages);

			// Test non-existent country
			expect(ColoringHelper.getColorByCountryId('999')).toBe('none');
		});
	});

	describe('getDefaultColor', () => {
		test('should return "none" as default color', () => {
			expect(ColoringHelper.getDefaultColor()).toBe('none');
		});
	});
});

describe('country with several selected languages', () => {
	const data = new Map(languageMap as unknown as [string, any][]);
	const colorOf = (countryId: string, ...names: string[]) => {
		ColoringHelper.assignColors(names.map((name) => data.get(name)));
		const color = get(countryColors).get(countryId);
		const languages = data.get(names[0]).countries.find((c: any) => c.countryId === countryId).languages;
		return names.find((name) => {
			const share = languages.find((l: any) => l.language.toLowerCase() === name).percentage;
			return shade(get(languageColors).get(name)!, share) === color;
		});
	};

	test('gets the color of the language with the most speakers there, in any order', () => {
		expect(colorOf('504', 'french', 'arabic')).toBe('arabic'); // Morocco
		expect(colorOf('504', 'arabic', 'french')).toBe('arabic');
		expect(colorOf('124', 'french', 'english')).toBe('english'); // Canada
	});

	test('gets the color of the first language if they are equal', () => {
		expect(colorOf('756', 'swiss german', 'german')).toBe('swiss german'); // Switzerland
	});
});

describe('strength of the colors', () => {
	test('grows with the share of speakers, and a small share stays visible', () => {
		const strengths = [0, 0.02, 0.1, 0.5, 1].map((share) => ColoringHelper.getStrength(share));
		expect(strengths).toEqual([...strengths].sort((a, b) => a - b));
		expect(strengths[0]).toBeGreaterThanOrEqual(0.25);
		expect(strengths[4]).toBe(1);
	});

	test('mixes with white', () => {
		expect(ColoringHelper.mixWithWhite('#1976D2', 1)).toBe('#1976D2');
		expect(ColoringHelper.mixWithWhite('#000000', 0.5)).toBe('#808080');
		expect(ColoringHelper.mixWithWhite('#1976D2', 0)).toBe('#FFFFFF');
	});
});
