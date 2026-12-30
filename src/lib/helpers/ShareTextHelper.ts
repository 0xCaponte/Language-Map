/**
 * @fileoverview Text of the share button, with the selected languages when they fit.
 */

// X counts every link as 23 characters, whatever its length
const MAX_LENGTH = 280;
const LINK = 'https://languagemap.world';
const LINK_LENGTH = 23;

// ISO 639 codes: two letters if the language has them, otherwise three
const LANGUAGE_CODES: Record<string, string> = {
	arabic: 'AR',
	tigrinya: 'TI',
	english: 'EN',
	samoan: 'SM',
	macedonian: 'MK',
	albanian: 'SQ',
	french: 'FR',
	somali: 'SO',
	afar: 'AA',
	urdu: 'UR',
	punjabi: 'PA',
	pashto: 'PS',
	'sign language': 'SIGN',
	sindhi: 'SD',
	saraiki: 'SKR',
	irish: 'GA',
	danish: 'DA',
	afrikaans: 'AF',
	oshiwambo: 'NG',
	german: 'DE',
	herero: 'HZ',
	khoekhoe: 'NAQ',
	kwangali: 'KWN',
	akan: 'AK',
	ewe: 'EE',
	slovak: 'SK',
	czech: 'CS',
	romanian: 'RO',
	korean: 'KO',
	serbian: 'SR',
	'seychellois-creole': 'CRS',
	armenian: 'HY',
	portuguese: 'PT',
	spanish: 'ES',
	umbundu: 'UMB',
	russian: 'RU',
	tajik: 'TG',
	uzbek: 'UZ',
	polish: 'PL',
	kituba: 'MKW',
	lingala: 'LN',
	bosnian: 'BS',
	croatian: 'HR',
	italian: 'IT',
	mayan: 'MYN',
	estonian: 'ET',
	finnish: 'FI',
	nepali: 'NE',
	maithali: 'MAI',
	hindi: 'HI',
	tswana: 'TN',
	bisaya: 'CEB',
	filipino: 'FIL',
	kurdish: 'KU',
	aramaic: 'ARC',
	turkish: 'TR',
	kirundi: 'RN',
	mongolian: 'MN',
	guarani: 'GN',
	berber: 'BER',
	dutch: 'NL',
	frisian: 'FY',
	swedish: 'SV',
	hausa: 'HA',
	yoruba: 'YO',
	igbo: 'IG',
	fula: 'FF',
	palauan: 'PAU',
	japanese: 'JA',
	swahili: 'SW',
	kazakh: 'KK',
	sinhala: 'SI',
	tamil: 'TA',
	burmese: 'MY',
	aymara: 'AY',
	quechua: 'QU',
	wolof: 'WO',
	kyrgyz: 'KY',
	chinese: 'ZH',
	cantonese: 'YUE',
	shanghainese: 'WUU',
	zhuang: 'ZA',
	dari: 'PRS',
	turkmen: 'TK',
	ndebele: 'ND',
	sesotho: 'ST',
	sepedi: 'NSO',
	swazi: 'SS',
	tsonga: 'TS',
	venda: 'VE',
	xhosa: 'XH',
	zulu: 'ZU',
	maltese: 'MT',
	gilbertese: 'GIL',
	kriolu: 'KEA',
	icelandic: 'IS',
	mandinka: 'MNK',
	pulaar: 'FUC',
	bislama: 'BI',
	bengali: 'BN',
	marathi: 'MR',
	telugu: 'TE',
	gujarati: 'GU',
	kannada: 'KN',
	odia: 'OR',
	malayalam: 'ML',
	assamese: 'AS',
	lao: 'LO',
	comorian: 'ZDJ',
	catalan: 'CA',
	basque: 'EU',
	galician: 'GL',
	dhivehi: 'DV',
	indonesian: 'ID',
	malay: 'MS',
	javanese: 'JV',
	sundanese: 'SU',
	vietnamese: 'VI',
	luganda: 'LG',
	malagasy: 'MG',
	fijian: 'FJ',
	norwegian: 'NO',
	sami: 'SE',
	greek: 'EL',
	'hiri motu': 'HO',
	'tok pisin': 'TPI',
	kinyarwanda: 'RW',
	kikongo: 'KG',
	tshiluba: 'LUA',
	lithuanian: 'LT',
	khmer: 'KM',
	luxembourgish: 'LB',
	'mauritian-creole': 'MFE',
	ukrainian: 'UK',
	zarma: 'DJE',
	fon: 'FON',
	patois: 'ACF',
	tuvaluan: 'TVL',
	tongan: 'TO',
	georgian: 'KA',
	oromo: 'OM',
	amharic: 'AM',
	'vincentian-creole': 'SVC',
	'belizean-creole': 'BZJ',
	'haitian-creole': 'HT',
	moore: 'MOS',
	peul: 'FF',
	dyula: 'DYU',
	'jamaican-patois': 'JAM',
	forro: 'CRI',
	nahuatl: 'NAH',
	chuukese: 'CHK',
	pohnpeian: 'PON',
	sango: 'SG',
	montenegrin: 'CNR',
	makhuwa: 'VMW',
	latvian: 'LV',
	chewa: 'NY',
	lomwe: 'LON',
	yao: 'YAO',
	bambara: 'BM',
	dogon: 'DTS',
	soninke: 'SNK',
	songhay: 'SON',
	senufo: 'SPP',
	latin: 'LA',
	bemba: 'BEM',
	nyanja: 'NY',
	tonga: 'TOI',
	pijin: 'PIS',
	nauru: 'NA',
	'upper-guinea-creole': 'POV',
	welsh: 'CY',
	'nigerian-pidgin': 'PCM',
	'trinidadian-creole': 'TRF',
	'taiwanese hokkien': 'NAN',
	'taiwanese hakka': 'HAK',
	tatar: 'TT',
	chechen: 'CE',
	chibarwe: 'BWG',
	kalanga: 'KCK',
	khoisan: 'KHI',
	ndau: 'NDC',
	shona: 'SN',
	sotho: 'ST',
	'zimbabwean-sign-language': 'ZIB',
	slovene: 'SL',
	belarusian: 'BE',
	thai: 'TH',
	maori: 'MI',
	marshallese: 'MH',
	mende: 'MEN',
	krio: 'KRI',
	themne: 'TEM',
	dzongkha: 'DZ',
	'swiss german': 'GSW',
	romansh: 'RM',
	hungarian: 'HU',
	hebrew: 'HE',
	bulgarian: 'BG',
	azerbaijani: 'AZ',
	tetum: 'TET',
	persian: 'FA',
	farsi: 'FA',
};

/**
 * Finds the short code of a language
 *
 * @param languageName
 * @returns the code, or undefined if the language has none
 */
export function getLanguageCode(languageName: string): string | undefined {
	return LANGUAGE_CODES[languageName.toLowerCase()];
}

/**
 * Calculates the length as X counts it: a link is 23, an emoji is 2
 *
 * @param text
 * @returns number of characters
 */
export function getTweetLength(text: string): number {
	// Without the link and without the invisible character that some emojis have
	const characters = [...text.replace(LINK, '').replaceAll('\uFE0F', '')];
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
 * and if that is still too long, it leaves the languages out.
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
	const buildText = (languages: string) =>
		`I can speak ${languages}with ${speakers} people in ${countries} ${countryText} - that's ${worldPercentage}% of the world's population! 🌐🗺️🗣️ Explore where your languages connect you! #LanguageMap ${LINK} by @0xCaponte`;

	// Full names first, then codes. Two names can share one code (Persian, Farsi).
	const names = languageNames.map(getDisplayName);
	const codes = [...new Set(languageNames.map((name) => getLanguageCode(name) ?? getDisplayName(name)))];
	const options = [`${joinList(names, 'and')} `, `${joinList(codes, '&')} `];

	// First option that fits in a tweet
	const fitting = options.map(buildText).find((text) => getTweetLength(text) <= MAX_LENGTH);

	return fitting ?? buildText('');
}
