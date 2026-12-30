<script lang="ts">
	import { selectedLanguages } from '$lib/store';
	import { CountryDataHelper } from '$lib/helpers/CountryDataHelper';
	import { StringHelper } from '$lib/helpers/StringHelper';
	import { ColoringHelper } from '$lib/helpers/ColoringHelper';
	import { getShareText } from '$lib/helpers/ShareTextHelper';

	import LanguageStats from '$lib/components/LanguageStats.svelte';
	import type Language from '$lib/model/language';
	import Icon from './Icon.svelte';

	let countryDataHelper = new CountryDataHelper();
	const stringHelper = new StringHelper();

	// Filter is data for all or for just UN countries is used
	let unMember = true;

	// Track the currently active accordion
	let activeAccordion: string | null = null;

	function setActiveAccordion(languageName: string) {
		activeAccordion = activeAccordion === languageName ? null : languageName;
	}

	// Shares shown in the key of the map colors, in a neutral grey
	const colorKey = [0.01, 0.5, 1].map((share) => ({
		label: `${share * 100}%`,
		color: ColoringHelper.mixWithWhite('#4B5563', ColoringHelper.getStrength(share))
	}));

	// Reactive stats
	let totals: Language;
	let speakers: string = '0';
	let countries: number = 0;
	let nonUnCountries: boolean = false;
	let worldPercentage: string = '0';

	// Use a separate reactive statement for updating derived stats
	$: if (totals) {
		speakers = stringHelper.formatNumber(totals.statistics.getSpeakers(unMember));
		countries = totals.statistics.getCountries(unMember);
		nonUnCountries = totals.statistics.hasNonUNCountries();
		worldPercentage = stringHelper.formatPercentageNumber(
			totals.statistics.getWorldPercentage(unMember)
		);
	}

	// Reactive subscription to the store
	let languages: Language[];
	$: languages = $selectedLanguages;
	$: totals = countryDataHelper.getLanguageSummary(languages);

	/**
	 * Share communication stats on twitter
	 */
	function shareOnTwitter() {
		// Defualt Message
		let tweetText =
			'Your Languages, Your Map 🌐🗺️🗣️ Explore Where Your Languages Connect You! #LanguageMap https://languagemap.world by @0xCaponte';

		// Message for non 0 statistics
		if (totals.statistics.getSpeakers(unMember) > 0) {
			tweetText = getShareText(
				languages.map((language) => language.name),
				speakers,
				countries,
				worldPercentage
			);
		}

		const encodedTweet = encodeURIComponent(tweetText);
		const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodedTweet}`;

		window.open(twitterIntentUrl, '_blank');
	}
</script>

<div>
	<!-- Sticky Stats Header -->
	<div class="relative sticky top-0 z-10 p-4 bg-white mx-auto lg:w-auto lg:max-w-4xl">
		<p class="font-semibold text-ms text-center">Communication Stats:</p>

		<!-- Read aloud by screen readers when the languages change -->
		<p class="sr-only" role="status">
			{#if languages.length > 0}
				You can speak with {speakers} people in {countries}
				{countries === 1 ? 'country' : 'countries'}, {worldPercentage}% of the world
			{/if}
		</p>

		<!-- Content centered within the div -->
		<div aria-hidden="true" class="flex flex-wrap justify-center gap-x-2 py-1">
			<div>
				<span
					>🗺️{countries}{#if nonUnCountries}<span
							class="text-gray-500 cursor-help"
							title="Non-UN member countries are in the list, but not in the totals"
							aria-label="Non-UN member countries are in the list, but not in the totals">*</span
						>
					{/if}</span
				>
			</div>
			<div><span>🗣️{speakers}</span></div>
			<div>
				<span>🌐{worldPercentage}%</span>
			</div>
		</div>

		<!-- Share Button, to the right of the title, so that it never covers the numbers -->
		<button
			on:click={shareOnTwitter}
			class="absolute right-0 top-4 twitter-share-button"
			aria-label="Share on X (Twitter)"
		>
			<Icon name="share-nodes" size="md" />
		</button>
	</div>

	<!-- Key of the map colors: the stronger the color, the more people speak the language -->
	{#if languages.length > 0}
		<div class="flex flex-wrap items-center justify-center gap-x-2 text-xs text-gray-500">
			<span>Speakers in the country:</span>
			{#each colorKey as { label, color }}
				<span class="flex items-center gap-1 whitespace-nowrap">
					<span
						class="inline-block h-3 w-3 rounded-sm border border-gray-400"
						style="background-color: {color};"
					></span>{label}
				</span>
			{/each}
		</div>
	{/if}

	<!-- Scrollable List -->
	<div>
		{#each languages as language (language.name)}
			<LanguageStats
				{language}
				{unMember}
				active={activeAccordion === language.name}
				onToggle={setActiveAccordion}
			/>
		{/each}
	</div>
</div>
