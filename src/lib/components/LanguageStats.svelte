<script lang="ts">
	import { ColoringHelper } from '$lib/helpers/ColoringHelper';
	import { languageColors } from '$lib/store';
	import { StringHelper } from '$lib/helpers/StringHelper';
	import type Language from '$lib/model/language';
	import { getShareOfSpeakers } from '$lib/helpers/CountryDataHelper';
	import { formatLanguagePercentage } from '$lib/helpers/CountryModalHelper';
	import { selectCountry } from '$lib/helpers/CountrySelectionHelper';
	import Icon from './Icon.svelte';

	// Properties that can be customized
	export let language: Language;
	export let unMember: boolean;
	export let active: boolean; // This accordion is active
	export let onToggle: (id: string) => void;

	// Reactive subscription to the store
	let languageColor: string;
	$: $languageColors, (languageColor = ColoringHelper.getColorByLanguageName(language.name));

	const stringHelper = new StringHelper();

	// Accordion click
	function handleAccordionClick() {
		onToggle(language.name);
	}

	// Keydown for accordion
	function handleAccordeonKeydown(event: KeyboardEvent) {
		if (event.key === 'Enter' || event.key === ' ') {
			event.preventDefault(); // Space would also scroll the page
			handleAccordionClick();
		}
	}
</script>

{#if language}
	<div class="list-container py-3">
		<div class="border border-gray-200 rounded-lg shadow-sm p-3">
			<!-- First Row: Circle and Language Name -->
			<div
				tabindex="0"
				role="button"
				aria-expanded={active}
				on:click={() => onToggle(language.name)}
				on:keydown={(event) => handleAccordeonKeydown(event)}
				class="cursor-pointer flex justify-between items-center"
			>
				<!-- Content and Circle -->
				<div class="flex items-center">
					<span class="circle" style="background-color: {languageColor};"></span>
					<span class="ml-2"
						>{stringHelper.capitalize(language.name)}{#if language.name
							.toLowerCase()
							.includes('sign')}
							<span
								class="text-gray-500 cursor-help"
								title="Groups different types of sign language - See About page for details"
								aria-label="Groups different types of sign language - See About for details">⬥</span
							>
						{/if}</span
					>
				</div>

				<!-- Arrow to open/clode area -->
				<Icon name="angle-down" class={active ? 'rotate-180' : ''} size="sm" aria-hidden="true" />
			</div>
			<!-- Second Row: Countries and Speakers Information -->
			<div class="flex flex-col">
				<!-- Read aloud by screen readers -->
				<p class="sr-only">
					{language.statistics.getCountries(unMember)} countries,
					{stringHelper.formatNumber(language.statistics.getSpeakers(unMember))} speakers
				</p>

				<div aria-hidden="true" class="flex flex-wrap gap-x-1 py-1">
					<span>
						🗺️{language.statistics.getCountries(unMember)}{#if language.hasNonUNCountries()}<span
								class="text-gray-500 cursor-help"
								title="Non-UN member countries are in the list, but not in the totals"
								aria-label="Non-UN member countries are in the list, but not in the totals">*</span
							>{/if}
					</span>
					<span>
						🗣️{stringHelper.formatNumber(language.statistics.getSpeakers(unMember))}
					</span>
				</div>
			</div>

			{#if active}
				<ul>
					{#each language.countries as country}
						<li class="list-item">
							<!-- Opens the country, as a click on the map does -->
							<button
								type="button"
								class="w-full rounded px-1 py-1 text-left hover:bg-gray-100"
								on:click={() => selectCountry(country.countryId)}
							>
							<span class="emoji-flag" style="font-family: 'FlagEmoji';">
								{country.flag}
							</span>
							{country.commonName}{#if !country.unMember}<span
									class="text-gray-500 cursor-help"
									title="Non-UN member country"
									aria-label="Non-UN member country">*</span
								>{/if}:
							<span>{stringHelper.formatNumber(country.getSpeakers(language.name))}</span>
							<!-- Part of the country that speaks the language -->
							<span class="text-xs text-gray-500 whitespace-nowrap"
								>({formatLanguagePercentage(
									getShareOfSpeakers(country, [language.name])
								)}%)</span
							>
							</button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
{/if}

<style>
	.circle {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		margin-right: 8px;
		display: inline-block;
		vertical-align: middle;
	}
</style>
