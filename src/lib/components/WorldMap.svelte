<script lang="ts">
	import { onMount } from 'svelte';
	import FlatMapComponent from './FlatMapComponent.svelte';
	import GlobeMapComponent from './GlobeMapComponent.svelte';
	import { selectedLanguages } from '$lib/store';
	import { Spinner } from 'flowbite-svelte';
	import { MapHelper } from '$lib/helpers/MapHelper';
	import CountryLookupHelper from '$lib/helpers/CountryLookupHelper';
	import { fade } from 'svelte/transition';
	import CountryDetailModal from '$lib/components/CountryDetailModal.svelte';

	let isSmallScreen = false;
	let worldData: any = null;

	/**
	 * Loads the map and switches between globe and flat map when the size of the screen changes.
	 */
	onMount(() => {
		const smallScreen = window.matchMedia('(max-width: 1023.98px)');
		const checkScreenSize = () => (isSmallScreen = smallScreen.matches);
		checkScreenSize();
		smallScreen.addEventListener('change', checkScreenSize);

		// Fetch the topo json
		MapHelper.fetchMapData()
			.then((data) => {
				worldData = data;
				void CountryLookupHelper.preload();
			})
			.catch((error) => console.error('Failed to load the map', error));

		return () => smallScreen.removeEventListener('change', checkScreenSize);
	});
</script>

<!-- Map Components -->
{#if !worldData}
	<div
		class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
		out:fade={{ duration: 150 }}
	>
		<Spinner color="blue" />
	</div>
{:else if isSmallScreen}
        <GlobeMapComponent {worldData} languages={$selectedLanguages} />
{:else}
        <FlatMapComponent {worldData} languages={$selectedLanguages} />
{/if}

<CountryDetailModal />
