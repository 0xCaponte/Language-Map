# Changelog

All notable changes to the Language Map project will be documented in this file.

## Unreleased

### Improvements
- Newer versions of the test and Cloudflare tools (`vitest`, `jsdom`, `wrangler`, `@sveltejs/adapter-cloudflare`), which fix 26 of the 31 reported security problems. None of them affected the site
- Easier to tap a country next to a small one, such as Switzerland: the page zooms up to 10 times on a phone, and the dots are smaller and cover less when zoomed
- On a phone, the country window opens at its normal size when the page is zoomed
- A click on a country in the list of a language opens it, as on the map
- The more people speak the language in a country, the stronger is the colour. A small key explains it
- The list of a language shows the percentage of each country
- The country window says how many people you can talk to with your languages, and marks those languages
- The address keeps the selected languages, such as /?lang=es,en, and the share link opens the map with them
- About page: how accurate the numbers are, the 1% rule and the date of the last data update. The CIA World Factbook link opens a saved copy
- 34 languages added in 20 countries, three removed (English and Finnish in Estonia, French in the Netherlands), and six wrong numbers corrected (Herero, Tswana, Romansh, Turkish in Iraq, sign language in Pakistan, Russian in Tajikistan)
- About page: a new question explains how people who speak several languages are counted. The list of sources is up to date and shorter
- Population of all countries updated to the estimates of the United Nations for 2026 (it was from about 2020)
- Zimbabwe: the 11 small official languages have their real or estimated share and not 5% each. Khoisan has fewer than 20 speakers
- Each new language has its own page, and a test compares the pages with the data
- The share text names the selected languages when they fit in a tweet (codes if the names are too long)
- Very small percentages show as "<0.1%" and not as "0%"
- About 200 percentages updated from censuses, statistics offices and other official or reputable sources
- Globe: drag from any point, also from land. It follows the finger and keeps spinning after a flick
- The globe turns to the language that you add, and to the country of a country page.
- The 29 smallest countries, such as Malta and Singapore, are dots on the map and can be selected.
- A country gets the colour of the selected language that most people speak there, and not of the first one typed.
- Globe: about three times less calculation per frame
- Globe fits the screen on a phone in landscape
- Languages appear without the previous half-second wait, and are downloaded once per visit
- The selection is kept when you visit the About page and come back with the Home link
- Tab selects the highlighted suggestion, like Enter
- On phones, a swipe on land turns the globe. To scroll the page, swipe outside the globe
- The country data and the map come from the repository. The build and the site do not need R2 for them anymore
- The five icons are part of the project now. An update of the icon package cannot change them anymore
- Four packages that were not needed are gone (`d3`, `node-fetch`, `geojson`, `ts-node`). The map still uses `d3-geo`
- Node 26 (`.node-version`) and locked package versions (`package-lock.json`), so that each build uses the same tools
- The build checks the data and stops if it is wrong

### Bug Fixes
- The total for several languages counts a person who speaks more than one of them only once (estimate per country). Two names for the same speakers, such as Persian and Farsi, count once
- The world percentage uses the same populations as the countries. It was about 4% too low
- The build works again with new versions of Vite (the data script used `vite-node`)
- Search engines and shared links get `languagemap.world`, the main address. `www` redirects to it
- Each page tells search engines its own address. Before, all of them gave the home page
- The sitemap lists the language pages with their real address (all of them gave a 404)
- Guinea-Bissau is a UN member and Vatican City is not
- The search bar understands other names of the languages, such as Español, Deutsch, Mandarin or Tagalog.
- Fast typing no longer loses letters or languages
- Deleting a language from the search bar removes it from the map
- Tok Pisin, Hiri Motu, Tongan and Kriolu can be selected. All names also work with spaces
- Unfinished words are no longer marked as errors
- A country that shares several of the selected languages is counted once
- A tap on a suggestion no longer selects it twice, and scrolling over it no longer selects it
- The stats panel no longer covers a part of the suggestions
- A failed download of the country data is tried again

## Version 0.2 (2025)

### Features
- New dedicated language-specific page routing with `/{lang}` URLs. Ex: /english
- Fixed issues with input formatting and search suggestions
- Added unit tests for helpers and models integrated into Cloudflare CI
- Added support for multi-word languages. Ex: Swiss german

### Code Improvements
- Removed code redundancies
- Added test coverage for helpers and models

### Bug Fixes
- Fixed problems with input formatting and suggestions
- Resolved issues with the language API that were affecting pre-rendering of the language sites

## Version 0.1 (2024)

### Features
- Twitter/X share functionality for language statistics
- Interactive 3D globe map for smaller displays
- Flat map for larger displays
- Search suggestions with keyboard and click selection
- Language statistics with speakers count and percentage
- Emoji flag support for countries

### UI/UX Improvements
- Added icon to indicate globe rotation functionality
- Improved language bar input validation and error display
- Enhanced map navigation with drag functionality
- Fixed UI for various screen sizes with responsive design
- Added informative headline to the main page
- Changed color scheme with dark gray instead of black

### Code and Performance
- Added meta tags and Open Graph data for social sharing
- Improved map padding and visual elements
- Fixed issues with touch input on mobile devices
- Added session ID for anonymous analytics (currently not used at all due to Cloudflareworkers)
- Updated dependencies and build process for Cloudflare Pages
