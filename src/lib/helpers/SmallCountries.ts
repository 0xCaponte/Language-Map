/**
 * @fileoverview Countries that are too small for the map file (world-atlas, 110m).
 * The maps draw them as dots, so that they can be seen and selected.
 */

export interface SmallCountry {
	id: string; // ISO 3166-1 numeric
	name: string;
	position: [number, number]; // Longitude, latitude
}

// ISO 3166-1 numeric code, name, longitude and latitude
const data: [string, string, number, number][] = [
	['020', 'Andorra', 1.5, 42.5],
	['028', 'Antigua and Barbuda', -61.8, 17.05],
	['048', 'Bahrain', 50.55, 26.0],
	['052', 'Barbados', -59.53, 13.17],
	['132', 'Cape Verde', -23.04, 16.54],
	['174', 'Comoros', 44.25, -12.17],
	['212', 'Dominica', -61.33, 15.42],
	['308', 'Grenada', -61.67, 12.12],
	['296', 'Kiribati', 173.0, 1.42],
	['438', 'Liechtenstein', 9.53, 47.27],
	['462', 'Maldives', 73.0, 3.25],
	['470', 'Malta', 14.38, 35.94],
	['584', 'Marshall Islands', 168.0, 9.0],
	['480', 'Mauritius', 57.55, -20.28],
	['583', 'Micronesia', 158.25, 6.92],
	['492', 'Monaco', 7.4, 43.73],
	['520', 'Nauru', 166.92, -0.53],
	['585', 'Palau', 134.5, 7.5],
	['659', 'Saint Kitts and Nevis', -62.75, 17.33],
	['662', 'Saint Lucia', -60.97, 13.88],
	['670', 'Saint Vincent and the Grenadines', -61.2, 13.25],
	['882', 'Samoa', -172.33, -13.58],
	['674', 'San Marino', 12.42, 43.77],
	['678', 'Sao Tom and Principe', 7.0, 1.0],
	['690', 'Seychelles', 55.67, -4.58],
	['702', 'Singapore', 103.8, 1.37],
	['776', 'Tonga', -175.0, -20.0],
	['798', 'Tuvalu', 178.0, -8.0],
	['336', 'Vatican City', 12.45, 41.9]
];

export const SMALL_COUNTRIES: SmallCountry[] = data.map(([id, name, longitude, latitude]) => ({
	id,
	name,
	position: [longitude, latitude]
}));
