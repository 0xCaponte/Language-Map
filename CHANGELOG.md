# Changelog

All notable changes to the Language Map project will be documented in this file.

## Unreleased

### Improvements
- About page: how accurate the numbers are, the 1% rule and the date of the last data update. The CIA World Factbook link opens a saved copy
- 34 languages added in 20 countries, three removed (English and Finnish in Estonia, French in the Netherlands), and six wrong numbers corrected (Herero, Tswana, Romansh, Turkish in Iraq, sign language in Pakistan, Russian in Tajikistan)
- About page: a new question explains how people who speak several languages are counted. The list of sources is up to date and shorter
- Population of all countries updated to the estimates of the United Nations for 2026 (it was from about 2020)
- Zimbabwe: the 11 small official languages have their real or estimated share and not 5% each. Khoisan has fewer than 20 speakers
- Each new language has its own page, and a test compares the pages with the data
- Very small percentages show as "<0.1%" and not as "0%"
- About 200 percentages updated from censuses, statistics offices and other official or reputable sources
- The country data and the map come from the repository. The build and the site do not need R2 for them anymore
- The five icons are part of the project now. An update of the icon package cannot change them anymore
- Four packages that were not needed are gone (`d3`, `node-fetch`, `geojson`, `ts-node`). The map still uses `d3-geo`
- Node 26 (`.node-version`) and locked package versions (`package-lock.json`), so that each build uses the same tools
- The build checks the data and stops if it is wrong

### Bug Fixes
- The build works again with new versions of Vite (the data script used `vite-node`)
- Guinea-Bissau is a UN member and Vatican City is not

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
