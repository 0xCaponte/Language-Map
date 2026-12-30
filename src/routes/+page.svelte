<script lang="ts">
	import CommunicationStats from '$lib/components/CommunicationStats.svelte';
	import LanguageBar from '$lib/components/LanguageBar.svelte';
	import SearchSuggestions from '$lib/components/SearchSuggestions.svelte';
	import WorldMap from '$lib/components/WorldMap.svelte';
	import { onDestroy, onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { selectedCountry, selectedLanguages } from '$lib/store';
	import { getLanguagePath, readLanguages } from '$lib/helpers/LanguageLinkHelper';
	import { afterNavigate, replaceState } from '$app/navigation';
	import type Language from '$lib/model/language';
	import CountryLookupHelper from '$lib/helpers/CountryLookupHelper';

	let possibleLanguages: string[] = [];
	let selectedSuggestion: string = '';
	let inputValue = ''; // Bound to LanguageBar's input

	// References to the SearchSuggestions component
	let searchSuggestionsRef: SearchSuggestions;

	// Language to be passed by the URL-Param /{langueage}
	export let defaultLanguage: string = '';
	export let defaultCountrySlug: string = '';

	let lastAppliedCountrySlug: string | null = null;

	// Languages for the language bar, from the page (/spanish) or from the address (/?lang=...)
	let initialLanguages: string[] = defaultLanguage ? [defaultLanguage] : [];

	// Keep the selected languages in the address, so that it can be shared or saved
	let canChangeAddress = false; // Only after the page has opened
	let hadLanguages = false;
	afterNavigate(() => {
		canChangeAddress = true;
		updateAddress($selectedLanguages); // The Home link removes them from the address
	});
	$: if (canChangeAddress) updateAddress($selectedLanguages);

	/**
	 * Writes the selected languages to the address, without opening another page.
	 * A country page keeps its own address.
	 *
	 * @param languages
	 */
	function updateAddress(languages: Language[]) {
		// Nothing selected yet: the languages of the address are still loading
		if (defaultCountrySlug || (languages.length === 0 && !hadLanguages)) return;
		hadLanguages = true;

		const path = getLanguagePath(languages.map(({ name }) => name));
		if (path !== window.location.pathname + window.location.search) replaceState(path, {});
	}

	/**
	 * Fetch the available language names and sets a listener for the areas currently active
	 */
	onMount(async () => {
		if (browser) {
			// Also on a language page: Back can open /spanish for the address /?lang=es,fr
			const languagesInAddress = readLanguages(window.location.search);
			if (languagesInAddress.length) initialLanguages = languagesInAddress;

			// Event listener for detecting clicks outside input area
			document.addEventListener('click', handleOutsideActivity);
			document.addEventListener('touchend', handleOutsideActivity, { passive: true });
			document.addEventListener('keydown', handleOutsideActivity);

			const response = await fetch('/api/languages');
			if (response.ok) {
				possibleLanguages = await response.json();
			} else {
				console.error('Failed to fetch language names');
			}
		}
	});

	/**
	 * Removes the listener set onMount
	 */
	onDestroy(() => {
		if (browser) {
			document.removeEventListener('click', handleOutsideActivity);
			document.removeEventListener('touchend', handleOutsideActivity);
			document.removeEventListener('keydown', handleOutsideActivity);
		}
	});

	/**
	 * Passes along the input value received from the LanguageBar
	 * @param event
	 */
	function updateInputValue(event: CustomEvent<string>) {
		inputValue = event.detail;
	}

	/**
	 * Passes along the selected suggestion received from the SearchSuggestions
	 * @param event
	 */
	function handleSuggestionSelect(event: CustomEvent<string>) {
		selectedSuggestion = event.detail;
	}

	/**
	 * If clicked outside the input area (language bar or the suggestions), clear the suggestions shown
	 *
	 * @param event
	 */
	function handleOutsideActivity(event: any) {
		const outside = !event.target.closest('.input-area');
		if (outside) {
			searchSuggestionsRef?.clearSuggestions();
		}
	}

	async function applyDefaultCountrySelection(slug: string) {
		if (!browser || !slug) {
			return;
		}

		const country = await CountryLookupHelper.getCountryBySlug(slug);
		if (country) {
			selectedCountry.set(country);
			lastAppliedCountrySlug = slug;
		}
	}

	$: if (browser && defaultCountrySlug && defaultCountrySlug !== lastAppliedCountrySlug) {
		void applyDefaultCountrySelection(defaultCountrySlug);
	}

	$: if (browser && !defaultCountrySlug && lastAppliedCountrySlug) {
		selectedCountry.set(null);
		lastAppliedCountrySlug = null;
	}
</script>

<div class="container flex flex-col overflow-hidden h-full">
	<!-- Header Section -->
	<div class="text-center p-2">
		<p class="text-lg lg:text-2xl font-bold text-gray-800 mt-1 lg:mt-2">
			Explore Where Your Languages
			<span class="md:hidden"><br /></span><!-- active on small screens -->
			Connect You!
		</p>
	</div>

	<!-- Language Bar -->
	<div class="input-area w-full mx-auto px-4 relative z-20">
		<!-- Bound input to LanguageBar and listens for updates -->
		<LanguageBar
			{possibleLanguages}
			{initialLanguages}
			bind:selectedSuggestion
			on:updateInputValue={updateInputValue}
		/>

		<!-- SearchSuggestions shown as an overlay -->
		<div class="absolute w-full z-50 pr-8 -mt-7">
			<SearchSuggestions
				bind:this={searchSuggestionsRef}
				bind:inputValue
				{possibleLanguages}
				on:suggestionSelectedEvent={handleSuggestionSelect}
			/>
		</div>
	</div>

	<div class="flex flex-grow overflow-hidden flex-col lg:flex-row">
		<!-- Map Container - Flex-grow to fill available space -->
		<div class="w-full lg:w-3/4 xl:flex-grow overflow-auto">
			<WorldMap />
		</div>

		<!-- Communication Stats - independent scrolling -->
		<div class="w-full pt-4 xl:pt-0 lg:w-1/4 xl:m-3 overflow-auto overscroll-contain custom-scrollbar">
			<CommunicationStats />
		</div>
	</div>
</div>
