import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import CountryDataLoader from '$lib/server/helpers/CountryDataLoader';
import Country from '$lib/model/country';
import Language from '$lib/model/language';

const mockCountryData = [
  {
    name: { common: 'Utopia', official: 'Republic of Utopia' },
    ccn3: '123',
    cca2: 'UT',
    flag: '🇺🇹',
    independent: true,
    unMember: true,
    population: 1000,
    languages: [
      { language: 'English', percentage: 0.8 },
      { language: 'Utopian', percentage: 1.0 },
    ],
  },
  {
    name: { common: 'Elbonia', official: 'State of Elbonia' },
    ccn3: '456',
    cca2: 'EB',
    flag: '🇪🇱',
    independent: false,
    unMember: false,
    population: 500,
    languages: [{ language: 'Elbonian', percentage: 1.0 }],
  },
];

describe('CountryDataLoader', () => {
  it('should load and parse country data correctly', () => {
    const loader = new CountryDataLoader();
    loader.populateMaps(mockCountryData as any);

    // Check countryMap
    expect(loader.countryMap.size).toBe(2);
    expect(loader.countryMap.get('Utopia')).toBeInstanceOf(Country);
    expect(loader.countryMap.get('Utopia')?.commonName).toBe('Utopia');

    // Check languageMap
    expect(loader.languageMap.size).toBe(3);
    expect(loader.languageMap.get('english')).toBeInstanceOf(Language);
    expect(loader.languageMap.get('english')?.statistics.totalSpeakers).toBe(800);
    expect(loader.languageMap.get('english')?.statistics.numberOfUNCountries).toBe(1);
    expect(loader.languageMap.get('elbonian')?.statistics.totalSpeakers).toBe(500);
    expect(loader.languageMap.get('elbonian')?.statistics.numberOfUNCountries).toBe(0);
  });

  it('the data files of the site match the source files', () => {
    const read = (file: string) => JSON.parse(readFileSync(file, 'utf-8'));
    const loader = new CountryDataLoader();
    loader.populateMaps(read('src/lib/server/resources/countryData.json'));
    const plain = (map: Map<string, unknown>) => JSON.parse(JSON.stringify([...map]));

    // If this fails, run "npm run preprocess"
    expect(read('static/data/countryMap.json')).toEqual(plain(loader.countryMap));
    expect(read('static/data/languageMap.json')).toEqual(plain(loader.languageMap));
    expect(read('static/data/countries-110m.json')).toEqual(
      read('src/lib/server/resources/countries-110m.json')
    );
  });
});
