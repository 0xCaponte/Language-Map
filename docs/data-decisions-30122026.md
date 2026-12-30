# How we chose the numbers

This file explains the language data of the Language Map: where the numbers come from, what we accept, what we
do not accept, and why. It is only for people who read the code. The site does not publish it.

The data is in `src/lib/server/resources/countryData.json`. Last review: 30 December 2026.

## What a number means

**The share of the people in a country who can speak the language**, as a first or as a second language.

- A person counts for every language that they speak well: two, three, four or more.
  The languages of a country can therefore add up to more than 100%.
- A percentage is stored as a fraction. 9.2% is `0.092`, not `0.92`. This mistake happened four times.
- The number of speakers is not stored. The site calculates it: percentage × population.

## Which languages are listed

| Case | Listed? | Example |
|---|---|---|
| Official or co-official | Yes, also below 1% | Welsh in the United Kingdom |
| Sign language | Yes, also below 1% | New Zealand |
| De facto language, lingua franca, or widely spoken by a local community | Yes, from 1% | Nigerian Pidgin, Spanish in the United States |
| Foreign language that almost everybody speaks (about 70% or more) | Yes | English in the Netherlands |
| Foreign language that people learn, below about 70% | No | English in Germany and Japan |
| Official only in a small region, and mostly learned as a foreign language | No | German in Italy, Italian in Slovenia |
| Below 1%, and not official | No | |

**Why 1%?** Small numbers are hard to find and often not reliable, and the map stays clear.

**Why about 70%?** Then the language is enough for daily life in that country. It is a guide, not an exact limit.

**Large countries** can list languages with a small share, because the share is still many people. 3% of India is more
than 40 million people.

Left out on purpose: Spanish in Antigua and Barbuda, Mirandese in Portugal, English in Colombia, English and Finnish in
Estonia, French in the Netherlands.

## Which sources we accept

In this order:

1. **The authority of the language**, if it publishes speakers for each country:
   the OIF for French (2026 edition) and the Instituto Cervantes for Spanish.
2. **The census or the statistics office** of the country.
3. **Other reputable sources:** CIA World Factbook, Ethnologue, Université Laval, academic books.
4. **Wikipedia**, when it quotes one of these sources. We note the original source and not only "Wikipedia".

What we do with weaker information:

| Information | Decision | Why |
|---|---|---|
| People judge their own level (Afrobarometer, Eurobarometer) | Only confirms another number | People can rate themselves too high |
| Can read or write the language | Only if there is no number for speaking | Reading is not speaking |
| Mother tongue or home language | Only for local languages, or if nothing else exists | Far too low for English, French or Swahili |
| Size of an ethnic group | Not accepted as speakers | Not everybody in the group speaks the language |
| Only basic skills | Not counted, if the source shows the levels | A few sentences are not a conversation |
| Unicode CLDR | Only a hint | Most of its numbers have no source |

## How we choose between two numbers

1. **First the right question, then the newest year.** An older "can speak" beats a newer "mother tongue".
2. **One column and one edition for all countries.** For Spanish it is always "native + speaks it well",
   never the column with limited speakers.
3. **People who did not answer are not non-speakers.** We divide by the people who answered.
4. **Speakers and population must be from the same year.**
5. **Languages that belong together change together**, such as Malay and Indonesian.
6. **Without a better source, the old number stays**, unless it is clearly wrong. Many of the first numbers combined
   several sources, and there is no list of them. "Source not found" does not mean "wrong".

## Exceptions

| Entry | Number | Why |
|---|---|---|
| Kenya, Swahili and English | 92% and 60% | Only a survey (Afrobarometer), but the old 32.5% could not be right |
| Luxembourg, English | 71% | Eurobarometer. There is no other number, and it passes the 70% rule |
| Trinidad and Tobago, Trinidadian Creole | 75% | Ethnologue 2011, rounded: 1 million speakers |
| Belize, Spanish | 54% | The census asked who can speak it, so it wins over Cervantes |
| Mauritius, English | 72.6% | Can read and write it. There is no number for speaking |
| Morocco, Berber | 40% | Academic estimates, and not the 25% of the 2024 census |
| Iraq, Turkish | 7% | Estimate, between the counts of the Turkmen minority (3% to 9%) |
| Zimbabwe, Khoisan | below 0.1% | Fewer than 20 speakers, but it is an official language |
| Cyprus, Greek and Turkish | 61% and 23% | Estimates for the whole island |
| Switzerland, German | 76% | People who use it every week. The real number is probably higher |

Other weak numbers: Arabic in the Gulf states (calculated from the nationality of the residents), Persian in Iran (from a
book of 2000), Catalan in Andorra.

## People who speak several of the selected languages

The total must count each person once, but no source says how many people speak which combination. We estimate it for each
country with the people who do **not** speak the languages:

- 75% speak German, so 25% do not. 70% speak French, so 30% do not.
- 30% of 25% is 7.5%: they speak neither.
- 92.5% speak at least one.

**Why this way?** Adding both gives 145%, which is impossible. Only the larger one gives 75%, and leaves out everybody who
speaks only French. The estimate is always between the larger language and 100%.

**Its limit:** it assumes that the languages are spread evenly. In eight real cases it was 6 points off on average,
mostly too low.

**Two names for the same speakers count once:** Persian and Farsi, German and Swiss German, Malay and Indonesian. The list is
`SAME_SPEAKERS` in `src/lib/helpers/CountryDataHelper.ts`.

## Countries and population

- The countries are the 193 members of the United Nations, plus Vatican City, Kosovo and Taiwan. The totals count only UN members.
- A change of the UN status needs a link to `un.org`:
  [member states](https://www.un.org/en/about-us/member-states),
  [non-member states](https://www.un.org/en/about-us/non-member-states).
- The populations are the UN estimates for 2026
  ([World Population Prospects 2024](https://population.un.org/wpp/)).
- The world percentage divides by the sum of these populations, so both sides use the same source.

## How to change a number

1. Find a source, and check what it counts. Open the page, do not trust a search result.
2. Change `countryData.json`. For a new language, also add its name to `LanguageDataLoadingHelper.ts`
   and its code to `ShareTextHelper.ts`.
3. Run `npm run preprocess` and `npm test`. They stop on missing data, duplicates and impossible numbers.
4. Update the date on the About page (`dataUpdated`), and this file if a rule or an exception changes.

## The source of each number

470 numbers. For 278 of them the table names a source or says that it is our estimate. "Original number"
(192) means that it is from the first version of the site. There is no record of its source, and we found no better number.
The link is the page where we read the number. Often that is a page that quotes the source, such as Wikipedia.

| Country | Language | Share | What the source counts | Year | Source |
|---|---|---|---|---|---|
| Afghanistan | Dari | 77% | can speak it | 2020 | [CIA World Factbook, 2020 estimate](https://en.wikipedia.org/wiki/Demographics_of_Afghanistan) |
| Afghanistan | Pashto | 48% | can speak it | 2020 | [CIA World Factbook, 2020 estimate](https://en.wikipedia.org/wiki/Languages_of_Afghanistan) |
| Afghanistan | Uzbek | 11% | can speak it | 2020 | [CIA World Factbook, 2020 estimate](https://en.wikipedia.org/wiki/Languages_of_Afghanistan) |
| Afghanistan | Turkmen | 3% | can speak it | 2020 | [CIA World Factbook, 2020 estimate](https://en.wikipedia.org/wiki/Languages_of_Afghanistan) |
| Albania | Albanian | 98.8% | first or home language | 2011 | [Census 2011](https://en.wikipedia.org/wiki/Demographics_of_Albania) |
| Algeria | Arabic | 72% | can speak it | 2009 | [Leclerc (Université Laval) 2009, as cited by Wikipedia](https://en.wikipedia.org/wiki/Languages_of_Algeria) |
| Algeria | French | 32.9% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Algeria | Berber | 27.4% | can speak it | 2009 | [Université Laval 2009](https://en.wikipedia.org/wiki/Demographics_of_Algeria) |
| Andorra | French | 70% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Andorra | Catalan | 63.7% | can speak it | 2022 | [Coneixements i usos linguistics de la poblacio d'Andorra 2022 (Government of Andorra)](https://en.wikipedia.org/wiki/Languages_of_Andorra) |
| Andorra | Spanish | 57.6% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Angola | Portuguese | 71.2% | | | Original number |
| Angola | Umbundu | 23% | first or home language | 2014 | [Census 2014](https://en.wikipedia.org/wiki/Languages_of_Angola) |
| Antigua and Barbuda | English | 100% | | | Original number |
| Argentina | Spanish | 98.7% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Argentina | Guarani | 0.4% | | | Original number |
| Argentina | Quechua | 0.1% | | | Original number |
| Armenia | Armenian | 99% | can speak it | 2022 | [Armenia census 2022, main results (Statistical Committee)](https://en.wikipedia.org/wiki/Demographics_of_Armenia) |
| Armenia | Russian | 65.3% | can speak it |  | [Wikipedia table of Russian speakers](https://en.wikipedia.org/wiki/Geographical_distribution_of_Russian_speakers) |
| Australia | English | 93% | can speak it | 2021 | [ABS census 2021 (interpretation noted on the page)](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Australia | Sign Language | 0.1% | | | Original number |
| Austria | German | 89% | | | Original number |
| Austria | English | 73% | | | Original number |
| Azerbaijan | Azerbaijani | 96% | first or home language | 2019 | [Azerbaijan census 2019](https://en.wikipedia.org/wiki/Languages_of_Azerbaijan) |
| Bahamas | English | 87.3% | can speak it | 2003 | [Crystal 2003, with speakers of an English creole](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Bahrain | Arabic | 53.2% | can speak it | 2020 | [Our calculation: citizens and other Arabs, census 2020. A minimum](https://www.data.gov.bh/explore/dataset/population-by-governorate-nationality-groups-and-sex-census-2020/) |
| Bangladesh | Bengali | 99% | can speak it | 2022 | [BBS census 2022](https://en.wikipedia.org/wiki/Languages_of_Bangladesh) |
| Barbados | English | 100% | | | Original number |
| Belarus | Russian | 71% | | | Original number |
| Belarus | Belarusian | 66.7% | can speak it | 2009 | [Census 2009, mother tongue + good knowledge](https://en.wikipedia.org/wiki/Languages_of_Belarus) |
| Belgium | French | 77.1% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Belgium | Dutch | 75% | | | Original number |
| Belgium | German | 23% | | | Original number |
| Belize | English | 75.5% | can speak it | 2022 | [Statistical Institute of Belize, 2022 census (able to speak)](https://en.wikipedia.org/wiki/Languages_of_Belize) |
| Belize | Spanish | 54% | can speak it | 2022 | [Statistical Institute of Belize, 2022 census (able to speak)](https://en.wikipedia.org/wiki/Languages_of_Belize) |
| Belize | Belizean-Creole | 49% | can speak it | 2022 | [Statistical Institute of Belize, 2022 census (able to speak)](https://en.wikipedia.org/wiki/Languages_of_Belize) |
| Benin | French | 33.7% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Benin | Fon | 24% | can speak it | 2016 | [Elan Afrique](https://en.wikipedia.org/wiki/Languages_of_Benin) |
| Bhutan | Dzongkha | 70% | | | Original number |
| Bolivia | Spanish | 80.5% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Bolivia | Quechua | 17.2% | first or home language | 2012 | [CIA World Factbook, 2012 estimate](https://raw.githubusercontent.com/factbook/factbook.json/master/south-america/bl.json) |
| Bolivia | Aymara | 10.5% | first or home language | 2012 | [CIA World Factbook, 2012 estimate](https://raw.githubusercontent.com/factbook/factbook.json/master/south-america/bl.json) |
| Bolivia | Guarani | 0.6% | first or home language | 2012 | [CIA World Factbook, 2012 census basis](https://en.wikipedia.org/wiki/Demographics_of_Bolivia) |
| Bosnia and Herzegovina | Bosnian | 52.9% | first or home language | 2013 | [Census 2013 (mother tongue)](https://en.wikipedia.org/wiki/Demographics_of_Bosnia_and_Herzegovina) |
| Bosnia and Herzegovina | Serbian | 30.8% | first or home language | 2013 | [Census 2013 (mother tongue)](https://en.wikipedia.org/wiki/Demographics_of_Bosnia_and_Herzegovina) |
| Bosnia and Herzegovina | Croatian | 14.6% | first or home language | 2013 | [Census 2013 (mother tongue)](https://en.wikipedia.org/wiki/Demographics_of_Bosnia_and_Herzegovina) |
| Botswana | Tswana | 95% | can speak it |  | [Université Laval, can speak and understand it](https://axl.cefan.ulaval.ca/afrique/botswana.htm) |
| Botswana | English | 38.4% | can speak it |  | [Wikipedia, table of English speakers](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Brazil | Portuguese | 99% | can speak it | 2025 | [OEI](https://oei.int/wp-content/uploads/2025/11/oeilinguaportuguesaelementoscaraterizacao-web-pdf-pg-simples.pdf) |
| Brazil | Sign Language | 0.5% | | | Original number |
| Brunei | Malay | 61.7% | | | Original number |
| Bulgaria | Bulgarian | 86.2% | first or home language | 2021 | [Bulgarian census 2021 (NSI), mother tongue, undeclared excluded](https://en.wikipedia.org/wiki/Languages_of_Bulgaria) |
| Burkina Faso | Moore | 52.5% | | | Original number |
| Burkina Faso | French | 22.8% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Burkina Faso | Peul | 8.5% | | | Original number |
| Burkina Faso | Dyula | 5.7% | | | Original number |
| Burundi | Kirundi | 98% | | | Original number |
| Burundi | French | 8.7% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Burundi | English | 1% | | | Original number |
| Cambodia | Khmer | 95.8% | | | Original number |
| Cameroon | French | 41.1% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Cameroon | English | 25.2% | | | Original number |
| Canada | English | 87.1% | can speak it | 2021 | [Statistics Canada, 2021 census, knowledge of languages (able to converse)](https://en.wikipedia.org/wiki/Demographics_of_Canada) |
| Canada | French | 27.4% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Cape Verde | Kriolu | 95% | | | Original number |
| Cape Verde | Portuguese | 80% | can speak it | 2010 | [Ethnologue, citing the 2010 census](https://en.wikipedia.org/wiki/Portuguese_language) |
| Central African Republic | Sango | 92% | | | Original number |
| Central African Republic | French | 24.4% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Chad | Arabic | 60% | | | Original number |
| Chad | French | 12.8% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Chile | Spanish | 95.6% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| China | Chinese | 87.7% | can speak it | 2025 | [Ministry of Education of China, 2025 (read only in search results)](http://www.moe.gov.cn/jyb_xwfb/gzdt_gzdt/moe_1485/202609/t20260914_1450803.html) |
| China | Cantonese | 6% | | | Original number |
| China | Zhuang | 1.2% | first or home language | 2007 | [Ethnologue](https://en.wikipedia.org/wiki/Zhuang_languages) |
| China | Shanghainese | 1% | | | Original number |
| China | Sign Language | 0.4% | | | Original number |
| Chinese Taipei | Chinese | 83% | | | Original number |
| Chinese Taipei | Taiwanese Hokkien | 82% | | | Original number |
| Chinese Taipei | Taiwanese Hakka | 6% | | | Original number |
| Colombia | Spanish | 98.1% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Comoros | Comorian | 97% | | | Original number |
| Comoros | French | 37.7% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Comoros | Arabic | 10% | | | Original number |
| Congo | French | 61.4% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Congo | Kituba | 32.4% | first or home language |  | [Université Laval, mother tongue. A minimum](https://axl.cefan.ulaval.ca/afrique/congo.htm) |
| Congo | Lingala | 15% | | | Original number |
| Costa Rica | Spanish | 98.9% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Croatia | Croatian | 95.6% | | | Original number |
| Cuba | Spanish | 99.2% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Cyprus | English | 75% | | | Original number |
| Cyprus | Greek | 60.8% | | | Our estimate for the whole island, from the census of the south |
| Cyprus | Turkish | 23% | can speak it | 2023 | [Our estimate for the whole island, from Unicode CLDR](https://github.com/unicode-org/cldr) |
| Czechia | Czech | 95.3% | first or home language | 2021 | [CIA World Factbook, census 2021, without the people who did not answer](https://github.com/factbook/factbook.json) |
| Czechia | Slovak | 15% | | | Original number |
| DR Congo | Lingala | 59% | | | Original number |
| DR Congo | French | 50.7% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| DR Congo | Swahili | 40% | can speak it |  | [Survey quoted by Wikipedia](https://en.wikipedia.org/wiki/Demographics_of_the_Democratic_Republic_of_the_Congo) |
| DR Congo | Kikongo | 17% | can speak it |  | [Survey quoted by Wikipedia](https://en.wikipedia.org/wiki/Demographics_of_the_Democratic_Republic_of_the_Congo) |
| DR Congo | Tshiluba | 17% | can speak it |  | [Survey quoted by Wikipedia](https://en.wikipedia.org/wiki/Demographics_of_the_Democratic_Republic_of_the_Congo) |
| Denmark | Danish | 100% | | | Original number |
| Denmark | English | 86% | | | Original number |
| Djibouti | Somali | 53.6% | | | Original number |
| Djibouti | French | 50% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Djibouti | Afar | 31.3% | | | Original number |
| Djibouti | Arabic | 10.5% | | | Original number |
| Dominica | English | 94% | | | Original number |
| Dominican Republic | Spanish | 94.9% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Ecuador | Spanish | 93.7% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Ecuador | Quechua | 3.2% | can speak it | 2022 | [CIA World Factbook, 2022 census](https://raw.githubusercontent.com/factbook/factbook.json/master/south-america/ec.json) |
| Egypt | Arabic | 100% | | | Original number |
| El Salvador | Spanish | 99.9% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Equatorial Guinea | Spanish | 74% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Equatorial Guinea | French | 28.9% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Equatorial Guinea | Portuguese | 1% | | | Original number |
| Eritrea | Tigrinya | 70% | | | Original number |
| Eritrea | Arabic | 5% | | | Original number |
| Estonia | Estonian | 84% | can speak it | 2021 | [Estonian census 2021 (Statistics Estonia)](https://en.wikipedia.org/wiki/Demographics_of_Estonia) |
| Estonia | Russian | 66.6% | can speak it | 2021 | [Statistics Estonia, census 2021](https://en.wikipedia.org/wiki/Geographical_distribution_of_Russian_speakers) |
| Eswatini | Swazi | 95% | | | Original number |
| Eswatini | English | 49% | | | Original number |
| Ethiopia | Amharic | 50% | can speak it | 2020 | [Ethnologue 2019-2020, first + second language](https://en.wikipedia.org/wiki/Amharic) |
| Ethiopia | Oromo | 35% | | | Original number |
| Ethiopia | Somali | 6.2% | first or home language | 2007 | [Ethiopian census 2007](https://en.wikipedia.org/wiki/Languages_of_Ethiopia) |
| Ethiopia | Tigrinya | 5.9% | first or home language | 2007 | [Ethiopian census 2007](https://en.wikipedia.org/wiki/Languages_of_Ethiopia) |
| Ethiopia | Afar | 1.7% | first or home language | 2007 | [Ethiopian census 2007](https://en.wikipedia.org/wiki/Languages_of_Ethiopia) |
| Ethiopia | Sign Language | 0.5% | | | Original number |
| Fiji | Fijian | 65% | | | Original number |
| Fiji | Hindi | 40% | | | Original number |
| Fiji | English | 20.6% | | | Original number |
| Finland | Finnish | 97% | can speak it | 2017 | [Statistics Finland, first language 2019 + second language 2017](https://stat.fi/til/aku/2017/04/aku_2017_04_2018-12-12_kat_001_fi.html) |
| Finland | English | 70% | | | Original number |
| Finland | Swedish | 24% | can speak it | 2017 | [Statistics Finland 2017](https://stat.fi/til/aku/2017/04/aku_2017_04_2018-12-12_kat_002_fi.html) |
| France | French | 96.1% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| France | Sign Language | 0.1% | | | Original number |
| Gabon | French | 66.3% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Gambia | Mandinka | 38% | | | Original number |
| Gambia | Pulaar | 21% | | | Original number |
| Gambia | Wolof | 18% | | | Original number |
| Gambia | English | 2.5% | | | Original number |
| Georgia | Georgian | 85.1% | first or home language | 2024 | [Georgian census 2024, native language](https://en.wikipedia.org/wiki/Demographics_of_Georgia_%28country%29) |
| Germany | German | 100% | | | Original number |
| Germany | Sign Language | 0.1% | | | Original number |
| Ghana | Akan | 91% | | | Original number |
| Ghana | English | 67.2% | can read it | 2021 | [2021 Ghana census, literacy report (literate in English, age 6+)](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Ghana | Ewe | 38.2% | | | Original number |
| Greece | Greek | 99% | | | Original number |
| Grenada | English | 91% | | | Original number |
| Guatemala | Spanish | 75.9% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Guatemala | Mayan | 30% | | | Original number |
| Guinea | French | 27.8% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Guinea-Bissau | Upper-Guinea-Creole | 90.4% | | | Original number |
| Guinea-Bissau | Portuguese | 27.2% | can speak it | 2024 | [UK PCGN Toponymic Factfile 2024](https://en.wikipedia.org/wiki/Languages_of_Guinea-Bissau) |
| Guyana | English | 90.5% | | | Original number |
| Haiti | Haitian-Creole | 95% | | | Original number |
| Haiti | French | 42% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Honduras | Spanish | 95.1% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Hungary | Hungarian | 99.6% | | | Original number |
| Iceland | Icelandic | 100% | | | Original number |
| Iceland | English | 90% | | | Original number |
| India | Hindi | 57.1% | | | Original number |
| India | English | 10.7% | | | Original number |
| India | Bengali | 8.9% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Marathi | 8.2% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Telugu | 7.8% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Tamil | 6.3% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Urdu | 5.2% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Gujarati | 5% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Kannada | 4.9% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Odia | 3.6% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Punjabi | 3% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Malayalam | 2.9% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Assamese | 1.9% | can speak it | 2011 | [Census of India 2011, total speakers (first, second, third language)](https://en.wikipedia.org/wiki/Multilingualism_in_India) |
| India | Sign Language | 1.1% | | | Original number |
| Indonesia | Indonesian | 97% | can speak it | 2020 | [BPS Long Form Census 2020](https://en.wikipedia.org/wiki/Languages_of_Indonesia) |
| Indonesia | Malay | 97% | | | Same number as Indonesian, a standard form of Malay |
| Indonesia | Javanese | 32.3% | | | Original number |
| Indonesia | Sundanese | 16% | | | Original number |
| Iran | Persian | 85% | can speak it | 2000 | [Université Laval, from a book of 2000](https://axl.cefan.ulaval.ca/asie/iran.htm) |
| Iran | Farsi | 85% | can speak it | 2000 | [Same number as Persian: two names for one language](https://axl.cefan.ulaval.ca/asie/iran.htm) |
| Iran | Sign Language | 0.4% | | | Original number |
| Iraq | Arabic | 63% | | | Original number |
| Iraq | Kurdish | 20% | | | Original number |
| Iraq | Turkish | 7% | | | Our estimate, from the size of the Turkmen minority (3% to 9%) |
| Iraq | Aramaic | 5% | | | Original number |
| Iraq | Armenian | 0.1% | | | Original number |
| Ireland | English | 97.5% | can speak it | 2022 | [Central Statistics Office, census 2022](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Ireland | Irish | 39.8% | | | Original number |
| Israel | Hebrew | 100% | | | Original number |
| Israel | English | 85% | | | Original number |
| Israel | Russian | 20% | | | Original number |
| Israel | Arabic | 18% | | | Original number |
| Italy | Italian | 100% | | | Original number |
| Ivory Coast | French | 36.4% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Jamaica | English | 97.6% | can speak it | 2003 | [Crystal 2003, with speakers of an English creole](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Jamaica | Jamaican-Patois | 62% | | | Original number |
| Japan | Japanese | 100% | | | Original number |
| Jordan | Arabic | 100% | | | Original number |
| Kazakhstan | Russian | 83.7% | can speak it | 2021 | [Kazakhstan 2021 census, ability to speak (Bureau of National Statistics)](https://en.wikipedia.org/wiki/Languages_of_Kazakhstan) |
| Kazakhstan | Kazakh | 80.1% | can speak it | 2021 | [Kazakhstan 2021 census, ability to speak (Bureau of National Statistics)](https://en.wikipedia.org/wiki/Languages_of_Kazakhstan) |
| Kenya | Swahili | 92% | can speak it | 2009 | [Afrobarometer 2008/09 (survey)](https://www.afrobarometer.org/wp-content/uploads/2022/02/afropaperno172_linguistic_diversity_in_africa1.pdf) |
| Kenya | English | 60% | can speak it | 2009 | [Afrobarometer 2008/09 (survey)](https://www.afrobarometer.org/wp-content/uploads/2022/02/afropaperno172_linguistic_diversity_in_africa1.pdf) |
| Kiribati | Gilbertese | 96% | | | Original number |
| Kiribati | English | 25% | | | Original number |
| Kosovo | Albanian | 93.7% | first or home language | 2024 | [Kosovo 2024 census (Agency of Statistics), native language](https://en.wikipedia.org/wiki/Demographics_of_Kosovo) |
| Kosovo | Serbian | 2% | first or home language | 2011 | [CIA World Factbook, 2011 census](https://raw.githubusercontent.com/factbook/factbook.json/master/europe/kv.json) |
| Kuwait | Arabic | 61.5% | can speak it | 2021 | [Our calculation: citizens and other Arabs, census 2021. A minimum](https://gulfmigration.grc.net/kuwait-population-by-nationality-group-census-2021/) |
| Kyrgyzstan | Kyrgyz | 74% | | | Original number |
| Kyrgyzstan | Russian | 49.5% | can speak it | 2022 | [Kyrgyzstan 2022 census](https://en.wikipedia.org/wiki/Geographical_distribution_of_Russian_speakers) |
| Laos | Lao | 80% | | | Original number |
| Latvia | Latvian | 89.6% | can speak it | 2017 | [Statistics office 2017, first + other languages](https://stat.gov.lv/system/files/other_format/2020-03/AMA_2019_0.xlsx) |
| Latvia | Russian | 86% | can speak it | 2017 | [Statistics office 2017, first + other languages](https://stat.gov.lv/system/files/other_format/2020-03/AMA_2019_0.xlsx) |
| Lebanon | Arabic | 100% | | | Original number |
| Lebanon | French | 38% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Lesotho | Sesotho | 90% | | | Original number |
| Lesotho | English | 27.9% | | | Original number |
| Liberia | English | 60% | | | Original number |
| Libya | Arabic | 100% | | | Original number |
| Liechtenstein | German | 92.6% | first or home language | 2020 | [Liechtenstein census 2020, main language](https://en.wikipedia.org/wiki/Geographical_distribution_of_German_speakers) |
| Lithuania | Lithuanian | 95.8% | can speak it | 2021 | [Census 2021, first + foreign language](https://en.wikipedia.org/wiki/2021_Lithuanian_census) |
| Lithuania | Russian | 67.4% | can speak it |  | [Wikipedia table of Russian speakers](https://en.wikipedia.org/wiki/Geographical_distribution_of_Russian_speakers) |
| Luxembourg | French | 90.6% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Luxembourg | German | 78% | | | Original number |
| Luxembourg | Luxembourgish | 77% | | | Original number |
| Luxembourg | English | 71% | can speak it | 2023 | [Special Eurobarometer 540 (2023)](https://en.wikipedia.org/wiki/Languages_of_the_European_Union) |
| Madagascar | Malagasy | 99% | | | Original number |
| Madagascar | French | 26.6% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Malawi | Chewa | 57.4% | can read it | 2008 | [Census 2008, age 3 and older. A minimum](https://international.ipums.org/international-action/variables/MW2008A_0432) |
| Malawi | English | 30.5% | can read it | 2008 | [Census 2008, age 3 and older](https://international.ipums.org/international-action/variables/MW2008A_0431) |
| Malawi | Lomwe | 17% | | | Original number |
| Malawi | Yao | 13.5% | | | Original number |
| Malaysia | Malay | 95% | | | Original number |
| Malaysia | English | 65% | | | Original number |
| Maldives | Dhivehi | 98% | | | Original number |
| Maldives | English | 75% | | | Original number |
| Mali | Bambara | 80% | | | Original number |
| Mali | French | 20% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Mali | Fula | 9% | | | Original number |
| Mali | Dogon | 7.2% | | | Original number |
| Mali | Soninke | 6.4% | first or home language | 2009 | [CIA World Factbook, 2009 census](https://raw.githubusercontent.com/factbook/factbook.json/master/africa/ml.json) |
| Mali | Songhay | 5.6% | first or home language | 2009 | [CIA World Factbook, 2009 census](https://raw.githubusercontent.com/factbook/factbook.json/master/africa/ml.json) |
| Mali | Senufo | 2.6% | first or home language | 2009 | [CIA World Factbook, 2009 census](https://raw.githubusercontent.com/factbook/factbook.json/master/africa/ml.json) |
| Malta | Maltese | 90% | can speak it | 2022 | [National Statistics Office Malta 2022, at least basic knowledge](https://en.wikipedia.org/wiki/Languages_of_Malta) |
| Malta | English | 88% | can speak it | 2022 | [National Statistics Office Malta 2022, at least basic knowledge](https://en.wikipedia.org/wiki/Languages_of_Malta) |
| Marshall Islands | Marshallese | 99% | | | Original number |
| Marshall Islands | English | 98.2% | | | Original number |
| Mauritania | Arabic | 95% | | | Original number |
| Mauritania | French | 13% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Mauritius | Mauritian-Creole | 90% | first or home language | 2022 | [Statistics Mauritius, 2022 census, language usually spoken at home](https://en.wikipedia.org/wiki/Languages_of_Mauritius) |
| Mauritius | English | 72.6% | can read it | 2011 | [Census 2011 (sample), can read and write it](https://international.ipums.org/international-action/frequencies/MU2011A_0448) |
| Mauritius | French | 72.6% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Mauritius | Hindi | 35% | | | Original number |
| Mexico | Spanish | 94.2% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Mexico | Nahuatl | 1.2% | | | Original number |
| Micronesia | English | 57.6% | | | Original number |
| Micronesia | Chuukese | 50% | | | Original number |
| Micronesia | Pohnpeian | 26% | | | Original number |
| Moldova | Romanian | 81% | first or home language | 2024 | [Moldova 2024 census, language usually spoken](https://en.wikipedia.org/wiki/Languages_of_Moldova) |
| Monaco | French | 97% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Mongolia | Mongolian | 90% | | | Original number |
| Montenegro | Serbian | 43.2% | first or home language | 2023 | [Montenegro 2023 census (MONSTAT), mother tongue](https://en.wikipedia.org/wiki/Languages_of_Montenegro) |
| Montenegro | Montenegrin | 34.5% | first or home language | 2023 | [Montenegro 2023 census (MONSTAT), mother tongue](https://en.wikipedia.org/wiki/Languages_of_Montenegro) |
| Morocco | Arabic | 92.7% | can speak it | 2024 | [Morocco 2024 census, including second-language speakers](https://en.wikipedia.org/wiki/Languages_of_Morocco) |
| Morocco | Berber | 40% | can speak it | 2024 | [Morocco 2024 census](https://en.wikipedia.org/wiki/Languages_of_Morocco) |
| Morocco | French | 36.2% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Mozambique | Portuguese | 47.4% | can speak it | 2017 | [Mozambique 2017 census, age 5+ (INE)](https://en.wikipedia.org/wiki/Languages_of_Mozambique) |
| Mozambique | Makhuwa | 26.3% | first or home language | 2017 | [Mozambique 2017 census, first language, age 5+](https://en.wikipedia.org/wiki/Languages_of_Mozambique) |
| Myanmar | Burmese | 80% | | | Original number |
| Namibia | Oshiwambo | 48.9% | first or home language | 2011 | [Namibia 2011 census, main household language](https://en.wikipedia.org/wiki/Languages_of_Namibia) |
| Namibia | English | 17.2% | can speak it | 2003 | [Wikipedia, speakers in 2003. Probably too low](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Namibia | Khoekhoe | 11.3% | first or home language | 2011 | [Namibia 2011 census, main household language](https://en.wikipedia.org/wiki/Languages_of_Namibia) |
| Namibia | Afrikaans | 10.4% | first or home language | 2011 | [Namibia 2011 census, main household language](https://en.wikipedia.org/wiki/Languages_of_Namibia) |
| Namibia | Herero | 8.6% | first or home language | 2011 | [Namibia 2011 census, main household language](https://en.wikipedia.org/wiki/Languages_of_Namibia) |
| Namibia | Kwangali | 8.5% | first or home language | 2011 | [Namibia 2011 census, main household language](https://en.wikipedia.org/wiki/Languages_of_Namibia) |
| Namibia | German | 1% | | | Original number |
| Nauru | Nauru | 93% | | | Original number |
| Nauru | English | 66% | can speak it | 2011 | [Nauru census 2011](https://en.wikipedia.org/wiki/Demographics_of_Nauru) |
| Nepal | Nepali | 91.1% | can speak it | 2021 | [Census 2021, first + second language](https://en.wikipedia.org/wiki/Languages_of_Nepal) |
| Nepal | Hindi | 27% | | | Original number |
| Nepal | Maithali | 12% | can speak it | 2021 | [Census 2021, first + second language](https://en.wikipedia.org/wiki/Languages_of_Nepal) |
| Netherlands | Dutch | 100% | | | Original number |
| Netherlands | English | 92% | | | Original number |
| Netherlands | German | 70% | | | Original number |
| Netherlands | Frisian | 2% | first or home language | 2019 | [CBS (Statistics Netherlands), language most used at home, 2019](https://en.wikipedia.org/wiki/Languages_of_the_Netherlands) |
| New Zealand | English | 95.1% | can speak it | 2023 | [New Zealand census 2023, languages spoken](https://en.wikipedia.org/wiki/Demographics_of_New_Zealand) |
| New Zealand | Maori | 4.3% | can speak it | 2023 | [New Zealand census 2023, languages spoken](https://en.wikipedia.org/wiki/Demographics_of_New_Zealand) |
| New Zealand | Sign Language | 0.5% | can speak it | 2023 | [Census 2023, Stats NZ](https://en.wikipedia.org/wiki/Demographics_of_New_Zealand) |
| Nicaragua | Spanish | 97.1% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Niger | Hausa | 80% | can speak it | 2025 | [Ethnologue 2025, first + second language](https://en.wikipedia.org/wiki/Hausa_language) |
| Niger | Zarma | 15% | | | Original number |
| Niger | French | 13.4% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Nigeria | English | 57.9% | can read it | 2010 | [Statistics office 2010, 76,950 households](https://nigerianstat.gov.ng/download/43) |
| Nigeria | Nigerian-Pidgin | 56% | can speak it | 2020 | [Ethnologue 2020](https://en.wikipedia.org/wiki/Nigerian_Pidgin) |
| Nigeria | Hausa | 35% | | | Original number |
| Nigeria | Yoruba | 26% | | | Original number |
| Nigeria | Igbo | 20.3% | | | Original number |
| Nigeria | Fula | 7.8% | can speak it | 2020 | [Ethnologue](https://en.wikipedia.org/wiki/Nigerian_Fulfulde) |
| North Korea | Korean | 100% | | | Original number |
| North Macedonia | Macedonian | 66.2% | can speak it | 2021 | [CIA World Factbook, census 2021, without the people who did not answer](https://github.com/factbook/factbook.json) |
| North Macedonia | Albanian | 26.2% | can speak it | 2021 | [CIA World Factbook, census 2021, without the people who did not answer](https://github.com/factbook/factbook.json) |
| Norway | Norwegian | 95% | | | Original number |
| Norway | English | 88% | | | Original number |
| Norway | Sami | 0.3% | | | Original number |
| Oman | Arabic | 58% | can speak it | 2025 | [Our calculation: citizens and other Arabs, statistics office 2025. A minimum](https://api.ncsi.gov.om/uploads/pdfs/monthly_statistical_bulletin___december_2025_1766478007.pdf) |
| Pakistan | Urdu | 75% | can speak it | 2008 | [Kachru, Cambridge University Press 2008](https://en.wikipedia.org/wiki/Pakistan) |
| Pakistan | English | 49% | | | Original number |
| Pakistan | Punjabi | 37% | first or home language | 2023 | [Pakistan census 2023, mother tongue](https://en.wikipedia.org/wiki/Languages_of_Pakistan) |
| Pakistan | Pashto | 18.2% | first or home language | 2023 | [Pakistan census 2023, mother tongue](https://en.wikipedia.org/wiki/Languages_of_Pakistan) |
| Pakistan | Sindhi | 14.3% | first or home language | 2023 | [Pakistan census 2023, mother tongue](https://en.wikipedia.org/wiki/Languages_of_Pakistan) |
| Pakistan | Saraiki | 12% | first or home language | 2023 | [Pakistan census 2023, mother tongue](https://en.wikipedia.org/wiki/Languages_of_Pakistan) |
| Pakistan | Sign Language | 0.4% | can speak it | 2021 | [Wikipedia, a rough estimate without a source](https://en.wikipedia.org/wiki/Indo-Pakistani_Sign_Language) |
| Palau | English | 92.5% | can speak it |  | [Wikipedia, table of English speakers](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Palau | Palauan | 65.2% | first or home language | 2015 | [2015 estimate](https://en.wikipedia.org/wiki/Demographics_of_Palau) |
| Panama | Spanish | 86.4% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Papua New Guinea | Tok Pisin | 68.9% | | | Original number |
| Papua New Guinea | English | 40% | can speak it | 2011 | [PNG census 2011 (literate in English)](https://en.wikipedia.org/wiki/Languages_of_Papua_New_Guinea) |
| Papua New Guinea | Hiri Motu | 4.7% | can speak it | 2011 | [PNG census 2011 (literate in Hiri Motu)](https://en.wikipedia.org/wiki/Languages_of_Papua_New_Guinea) |
| Paraguay | Guarani | 77% | can speak it | 2012 | [Paraguay census 2012 (use of Guarani)](https://en.wikipedia.org/wiki/Languages_of_Paraguay) |
| Paraguay | Spanish | 67.3% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Peru | Spanish | 86% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Peru | Quechua | 13.9% | first or home language | 2017 | [INEI census 2017](https://en.wikipedia.org/wiki/Languages_of_Peru) |
| Peru | Aymara | 1.7% | first or home language | 2017 | [INEI census 2017](https://en.wikipedia.org/wiki/Languages_of_Peru) |
| Philippines | Filipino | 96% | can speak it | 2000 | [Census 2000](https://en.wikipedia.org/wiki/Tagalog_language) |
| Philippines | English | 55% | | | Original number |
| Philippines | Bisaya | 22.5% | first or home language | 2020 | [Philippine census 2020, native language (households)](https://en.wikipedia.org/wiki/Languages_of_the_Philippines) |
| Poland | Polish | 98.2% | | | Original number |
| Portugal | Portuguese | 96% | can speak it | 2025 | [OEI](https://oei.int/wp-content/uploads/2025/11/oeilinguaportuguesaelementoscaraterizacao-web-pdf-pg-simples.pdf) |
| Qatar | Arabic | 23.1% | can speak it | 2024 | [Our estimate: citizens and other Arabs, from UN data](https://www.un.org/development/desa/pd/content/international-migrant-stock) |
| Romania | Romanian | 91.6% | first or home language | 2021 | [Romanian census 2021 (mother tongue, of those who declared)](https://en.wikipedia.org/wiki/Romania) |
| Russia | Russian | 99% | can speak it | 2021 | [Census 2021, without the people who did not answer](https://en.wikipedia.org/wiki/Geographical_distribution_of_Russian_speakers) |
| Russia | Tatar | 2.4% | can speak it | 2021 | [Census 2021](https://www.kommersant.ru/doc/5759479) |
| Russia | Chechen | 1% | first or home language | 2010 | [CIA World Factbook, 2010 census](https://raw.githubusercontent.com/factbook/factbook.json/master/central-asia/rs.json) |
| Russia | Sign Language | 0.1% | can speak it | 2010 | [Russian census 2010](https://en.wikipedia.org/wiki/Russian_Sign_Language) |
| Rwanda | Kinyarwanda | 93% | | | Original number |
| Rwanda | English | 21.2% | can read it | 2022 | [Rwanda census 2022 (literacy, age 15+)](https://en.wikipedia.org/wiki/Languages_of_Rwanda) |
| Rwanda | French | 5.1% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Rwanda | Swahili | 4% | can read it | 2022 | [Census 2022](https://en.wikipedia.org/wiki/Languages_of_Rwanda) |
| Saint Kitts and Nevis | English | 78% | can speak it | 2003 | [Crystal 2003, with speakers of an English creole](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Saint Lucia | Patois | 95% | | | Original number |
| Saint Lucia | English | 43% | can speak it | 2003 | [Crystal 2003, with speakers of an English creole](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Saint Vincent and the Grenadines | English | 95% | can speak it | 2003 | [Crystal 2003, with speakers of an English creole](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Saint Vincent and the Grenadines | Vincentian-Creole | 95% | | | Original number |
| Samoa | Samoan | 91% | | | Original number |
| Samoa | English | 50% | can speak it | 2003 | [Crystal 2003](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| San Marino | Italian | 100% | | | Original number |
| Sao Tom and Principe | Portuguese | 98.4% | can speak it | 2012 | [Census 2012 via CIA World Factbook](https://en.wikipedia.org/wiki/Languages_of_São_Tomé_and_Príncipe) |
| Sao Tom and Principe | Forro | 36.2% | can speak it | 2012 | [Census 2012 via CIA World Factbook](https://en.wikipedia.org/wiki/Languages_of_São_Tomé_and_Príncipe) |
| Saudi Arabia | Arabic | 74.3% | can speak it | 2022 | [Our calculation: citizens and other Arabs, census 2022. A minimum](https://gulfmigration.grc.net/saudi-arabia-arab-population-by-country-of-citizenship-and-sex-census-2022/) |
| Senegal | Wolof | 80% | | | Original number |
| Senegal | French | 27.7% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Serbia | Serbian | 89.7% | first or home language | 2022 | [Serbia census 2022 (mother tongue)](https://en.wikipedia.org/wiki/Demographics_of_Serbia) |
| Seychelles | Seychellois-Creole | 89% | | | Original number |
| Seychelles | English | 62.8% | first or second home language | 2022 | [Census 2022, first or second language at home](https://www.nbs.gov.sc/downloads/1555-seychelles-population-and-housing-census-2022/download) |
| Seychelles | French | 53% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Sierra Leone | Krio | 87% | | | Original number |
| Sierra Leone | English | 83% | can speak it | 2003 | [Crystal 2003, with speakers of an English creole](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Sierra Leone | Mende | 36% | | | Original number |
| Sierra Leone | Themne | 36% | | | Original number |
| Singapore | English | 96% | | | Original number |
| Singapore | Chinese | 51% | | | Original number |
| Singapore | Malay | 10% | | | Original number |
| Singapore | Tamil | 2.5% | | | Original number |
| Slovakia | Slovak | 86.7% | can speak it | 2021 | [CIA World Factbook, census 2021, without the people who did not answer](https://github.com/factbook/factbook.json) |
| Slovakia | Czech | 24% | | | Original number |
| Slovenia | Slovene | 87% | | | Original number |
| Solomon Islands | Pijin | 68.4% | can read it | 2019 | [Census 2019](https://solomons.gov.sb/wp-content/uploads/2023/09/Solomon-Islands-2019-Population-Census-Report_Basic-Tables_Operations_Vol2.pdf) |
| Solomon Islands | English | 1.5% | can speak it |  | [Wikipedia: only 1 to 2% speak it fluently](https://en.wikipedia.org/wiki/Solomon_Islands) |
| Somalia | Somali | 94.4% | can speak it | 2023 | [Université Laval 2023](https://axl.cefan.ulaval.ca/afrique/somalie.htm) |
| Somalia | Arabic | 12.6% | | | Original number |
| South Africa | Zulu | 53.5% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Xhosa | 37.6% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | English | 37% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Afrikaans | 33.7% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Sepedi | 26.9% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Sesotho | 23.1% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Tswana | 23.1% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Tsonga | 11.1% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Swazi | 7.2% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Venda | 5.7% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Ndebele | 4.8% | can speak it | 2011 | [Census 2011, first + second language](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Africa | Sign Language | 1.5% | can speak it | 2022 | [Ethnologue 2022 (first + second language)](https://en.wikipedia.org/wiki/Languages_of_South_Africa) |
| South Korea | Korean | 100% | | | Original number |
| South Sudan | Arabic | 50% | | | Original number |
| South Sudan | English | 28% | can speak it | 2008 | [Our estimate: 28% can read any language in the census of 2008](https://international.ipums.org/international-action/variables/LIT) |
| Spain | Spanish | 96% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Spain | Catalan | 17% | | | Original number |
| Spain | Galician | 6% | | | Original number |
| Spain | Basque | 2% | | | Original number |
| Spain | Sign Language | 0.1% | | | Original number |
| Sri Lanka | Sinhala | 87% | can speak it | 2012 | [CIA World Factbook, census 2012](https://github.com/factbook/factbook.json) |
| Sri Lanka | Tamil | 28.5% | | | Original number |
| Sri Lanka | English | 23.8% | can speak it | 2012 | [CIA World Factbook (census 2012)](https://en.wikipedia.org/wiki/Languages_of_Sri_Lanka) |
| Sudan | Arabic | 90% | can speak it |  | [Université Laval, 70% first + 20% second language](https://axl.cefan.ulaval.ca/afrique/soudan.htm) |
| Sudan | English | 10% | | | Original number |
| Suriname | Dutch | 90% | | | Original number |
| Suriname | English | 87% | can speak it | 2003 | [Crystal 2003, with speakers of an English creole](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Suriname | Hindi | 27% | | | Original number |
| Sweden | Swedish | 100% | | | Original number |
| Sweden | English | 89% | | | Original number |
| Switzerland | Swiss German | 76% | uses it every week | 2019 | [Statistics office 2019. A minimum](https://www.swissinfo.ch/eng/society/the-swiss-become-even-more-multilingual/46315082) |
| Switzerland | German | 76% | uses it every week | 2019 | [Statistics office 2019. A minimum](https://www.swissinfo.ch/eng/society/the-swiss-become-even-more-multilingual/46315082) |
| Switzerland | French | 67.3% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Switzerland | Italian | 15% | uses it every week | 2019 | [Statistics office 2019. A minimum](https://www.swissinfo.ch/eng/society/the-swiss-become-even-more-multilingual/46315082) |
| Switzerland | Romansh | 0.9% | uses it every week | 2019 | [Statistics office 2019. A minimum](https://www.swissinfo.ch/eng/society/the-swiss-become-even-more-multilingual/46315082) |
| Syria | Arabic | 67% | | | Original number |
| Tajikistan | Tajik | 84.4% | | | Original number |
| Tajikistan | Russian | 26% | can speak it | 2010 | [2010 census, Statistics Agency of Tajikistan (language knowledge)](https://en.wikipedia.org/wiki/Geographical_distribution_of_Russian_speakers) |
| Tajikistan | Uzbek | 12% | | | Original number |
| Tanzania | Swahili | 94.4% | can speak it |  | [Université Laval, first + second language](https://axl.cefan.ulaval.ca/afrique/tanzanie.htm) |
| Tanzania | English | 4.5% | can speak it | 2003 | [Université Laval](https://axl.cefan.ulaval.ca/afrique/tanzanie.htm) |
| Thailand | Thai | 90% | | | Original number |
| Thailand | Lao | 33% | | | Original number |
| Timor-Leste | Tetum | 85% | can speak it | 2010 | [Timor-Leste Census 2010, quoted by Université Laval](https://axl.cefan.ulaval.ca/asie/timor-1_situation.htm) |
| Timor-Leste | Indonesian | 44% | can speak it | 2010 | [Timor-Leste Census 2010, quoted by Université Laval](https://axl.cefan.ulaval.ca/asie/timor-1_situation.htm) |
| Timor-Leste | Portuguese | 30% | can speak it | 2010 | [Timor-Leste Census 2010, quoted by Université Laval](https://axl.cefan.ulaval.ca/asie/timor-1_situation.htm) |
| Timor-Leste | English | 15% | | | Original number |
| Togo | French | 41.1% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Tonga | Tongan | 98.9% | can speak it |  | [CIA World Factbook, "only Tongan" + "Tongan and another language"](https://github.com/factbook/factbook.json) |
| Tonga | English | 30% | can speak it | 2003 | [Crystal 2003](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Trinidad and Tobago | English | 100% | | | Original number |
| Trinidad and Tobago | Trinidadian-Creole | 75% | can speak it | 2011 | [Ethnologue, 2011](https://en.wikipedia.org/wiki/Trinidadian_Creole) |
| Tunisia | Arabic | 94% | | | Original number |
| Tunisia | French | 53.1% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Turkey | Turkish | 98.9% | | | Original number |
| Turkey | Kurdish | 10% | | | Original number |
| Turkmenistan | Turkmen | 72% | can speak it | 1999 | [Wikipedia, number of 1999](https://en.wikipedia.org/wiki/Turkmenistan) |
| Turkmenistan | Russian | 19.3% | can speak it | 2022 | [Census 2022](https://en.wikipedia.org/wiki/Geographical_distribution_of_Russian_speakers) |
| Tuvalu | Tuvaluan | 90% | | | Original number |
| Tuvalu | English | 50% | | | Original number |
| Uganda | Swahili | 54% | | | Original number |
| Uganda | English | 44.7% | can speak it | 2016 | [Uganda Bureau of Statistics (2016)](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Uganda | Luganda | 30% | can speak it | 2014 | [Ethnologue, 2014](https://en.wikipedia.org/wiki/Luganda) |
| Ukraine | Ukrainian | 87.8% | can speak it | 2001 | [Census 2001, before the war](https://en.wikipedia.org/wiki/Geographical_distribution_of_Ukrainian_speakers) |
| Ukraine | Russian | 65.7% | can speak it | 2001 | [Census 2001, before the war](https://axl.cefan.ulaval.ca/europe/ukraine-1demo.htm) |
| United Arab Emirates | Arabic | 26.3% | can speak it | 2024 | [Our estimate: citizens and other Arabs, from UN data](https://www.un.org/development/desa/pd/content/international-migrant-stock) |
| United Kingdom | English | 98% | can speak it | 2021 | [Census 2021](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| United Kingdom | Welsh | 0.8% | can speak it | 2021 | [Census 2021 (England and Wales)](https://en.wikipedia.org/wiki/Languages_of_the_United_Kingdom) |
| United Kingdom | Sign Language | 0.4% | | | Original number |
| United States | English | 96% | can speak it | 2022 | [Census Bureau, American Community Survey 2022](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| United States | Spanish | 15.4% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| United States | Sign Language | 0.3% | | | Original number |
| Uruguay | Spanish | 99.1% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Uzbekistan | Uzbek | 74.3% | | | Original number |
| Uzbekistan | Russian | 14.2% | | | Original number |
| Vanuatu | Bislama | 74% | can read it | 2009 | [Vanuatu census 2009, quoted by Université Laval](https://axl.cefan.ulaval.ca/pacifique/vanuatu.htm) |
| Vanuatu | English | 40% | can speak it | 2009 | [Vanuatu census 2009, quoted by Université Laval](https://axl.cefan.ulaval.ca/pacifique/vanuatu.htm) |
| Vanuatu | French | 23.9% | can speak it | 2025 | [OIF, La langue française dans le monde, 2026](https://www.francophonie.org/sites/default/files/2026-03/La_langue_francaise_dans_le_monde_Edition_2026.pdf) |
| Vatican City | Italian | 100% | | | Original number |
| Vatican City | Latin | 80% | | | Original number |
| Venezuela | Spanish | 97.4% | can speak it | 2025 | [Instituto Cervantes 2025, native + speaks it well](https://en.wikipedia.org/wiki/Spanish_language) |
| Vietnam | Vietnamese | 90% | | | Original number |
| Yemen | Arabic | 96.1% | can speak it | 2001 | [Université Laval, all varieties of Arabic together](https://axl.cefan.ulaval.ca/asie/yemen.htm) |
| Zambia | Bemba | 31% | main language | 2010 | [Census 2010](https://en.wikipedia.org/wiki/Languages_of_Zambia) |
| Zambia | English | 28% | can speak it | 2003 | [Census 2000: over 26% second + 1.7% first language](https://axl.cefan.ulaval.ca/afrique/zambie.htm) |
| Zambia | Nyanja | 25% | main language | 2010 | [Census 2010](https://en.wikipedia.org/wiki/Languages_of_Zambia) |
| Zambia | Tonga | 17.5% | main language | 2010 | [Census 2010](https://en.wikipedia.org/wiki/Languages_of_Zambia) |
| Zimbabwe | English | 82% | can speak it | 2010 | [Wikipedia, table of English speakers](https://en.wikipedia.org/wiki/List_of_countries_by_English-speaking_population) |
| Zimbabwe | Shona | 80.9% | first or home language | 2022 | [CIA World Factbook, 2022 estimate (mother tongue)](https://raw.githubusercontent.com/factbook/factbook.json/master/africa/zi.json) |
| Zimbabwe | Ndebele | 15% | | | Original number |
| Zimbabwe | Ndau | 2.7% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Tonga | 1.7% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Zimbabwean-Sign-Language | 1% | | | Original number |
| Zimbabwe | Tsonga | 0.8% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Venda | 0.5% | first or home language | 2022 | [CIA World Factbook, 2022 estimate](https://raw.githubusercontent.com/factbook/factbook.json/master/africa/zi.json) |
| Zimbabwe | Kalanga | 0.4% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Chibarwe | 0.2% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Chewa | 0.2% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Sotho | 0.2% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Tswana | 0.2% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Xhosa | 0.2% | first or home language | 2022 | [Cultural Atlas, census 2022](https://culturalatlas.sbs.com.au/zimbabwean-culture/zimbabwean-culture-population-statistics) |
| Zimbabwe | Khoisan | <0.1% | can speak it | 2014 | [Nyota 2015, "Tshawo, the Endangered Language of Zimbabwe"](https://en.wikipedia.org/wiki/Tjwao_dialect) |
