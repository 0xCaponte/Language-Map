/**
 * @fileoverview Short codes of the languages, for the share text and the address.
 */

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
	farsi: 'FA'
};

// Makes names comparable: small letters, and one space between words
const toKey = (name: string): string => name.toLowerCase().replace(/[\s_-]+/g, ' ');

const LANGUAGES_BY_NAME = new Map(
	Object.keys(LANGUAGE_CODES).map((language) => [toKey(language), language])
);

// Language of each code. Some codes belong to two languages (Persian, Farsi): the first one has it here.
const LANGUAGES_BY_CODE = new Map<string, string>();
Object.entries(LANGUAGE_CODES).forEach(([language, code]) => {
	if (!LANGUAGES_BY_CODE.has(code)) LANGUAGES_BY_CODE.set(code, language);
});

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
 * Finds the language of a code
 *
 * @param code in capital or small letters
 * @returns name of the language, or undefined if no language has the code
 */
export function getLanguageByCode(code: string): string | undefined {
	return LANGUAGES_BY_CODE.get(code.toUpperCase());
}

/**
 * Finds a language by its name, with spaces, hyphens or underscores between the words
 *
 * @param text for example Tok-Pisin
 * @returns name of the language, or undefined if the site does not have it
 */
export function getLanguageByName(text: string): string | undefined {
	return LANGUAGES_BY_NAME.get(toKey(text));
}
