<script lang="ts">
	import { geoNaturalEarth1, geoPath } from 'd3-geo';
	import { selectedCountry } from '$lib/store';
	import type Language from '$lib/model/language';
	import { MapHelper } from '$lib/helpers/MapHelper';
	import {
		onCountryClick,
		onCountryKeydown,
		onDotClick,
		onMapPress
	} from '$lib/helpers/CountrySelectionHelper';
	import { SMALL_COUNTRIES } from '$lib/helpers/SmallCountries';
	import { getDotRadius, pageZoom } from '$lib/helpers/ZoomHelper';

	export let worldData: any;
	export let languages: Language[];

	// Map setup & rendering. The shapes never change, so they are calculated only once.
	const condensedVersion = true; // without Antarctica
	const projection = geoNaturalEarth1();
	const path = geoPath().projection(projection).digits(2);
	const countries = MapHelper.processCountries(worldData, condensedVersion).map((country: any) => ({
		...country,
		shape: path(country)
	}));
	const borders = path(MapHelper.processBorders(worldData, condensedVersion));

	// Places of the small countries, drawn as dots
	const smallCountries = SMALL_COUNTRIES.map((country) => {
		const [x, y] = (projection as any)(country.position) as [number, number];
		return { ...country, x, y };
	});

	let activeCountryId: string | null = null;
	$: activeCountryId = $selectedCountry?.countryId ?? null;
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<svg
	width="100%"
	height="100%"
	viewBox="0 0 960 500"
	preserveAspectRatio="xMidYMid meet"
	on:pointerdown={onMapPress}
>
	<!-- Small countries: a larger area to tap, below the other countries -->
	{#each smallCountries as country}
		<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
		<circle
			cx={country.x}
			cy={country.y}
			r="8"
			fill="transparent"
			class="country-path"
			on:click={(event) => onDotClick(event, country.id)}
		/>
	{/each}

        <!--Countries. The Tab key skips them, the lists of the languages open them too -->
        {#each countries as country}
                {@const fillColor = MapHelper.getCountryFillColor(country.id, languages)}
                {@const isDefaultFill = !fillColor || fillColor === 'none'}
                <path
                        d={country.shape}
                        fill={isDefaultFill ? '#ffffff' : fillColor}
                        fill-opacity={isDefaultFill ? 0.01 : 1}
                        pointer-events="fill"
                        stroke={activeCountryId === country.id ? '#1d4ed8' : '#000'}
                        stroke-width={activeCountryId === country.id ? 2 : 1}
                        class="country-path"
                        class:selected-country={activeCountryId === country.id}
                        data-country-id={country.id}
                        data-country-name={country.properties?.name}
                        role="button"
                        tabindex="-1"
                        aria-pressed={activeCountryId === country.id}
                        aria-label={MapHelper.getCountryLabel(country.id, country.properties?.name ?? `Country ${country.id}`, languages)}
                        on:click={(event) => onCountryClick(event, country.id)}
                        on:keydown={(event) => onCountryKeydown(event, country.id)}
                />
        {/each}

        <!--Borders -->
        <path d={borders} fill="none" stroke="#1f2933" stroke-width="0.7" pointer-events="none" />

	<!-- Small countries -->
	{#each smallCountries as country}
		{@const fillColor = MapHelper.getCountryFillColor(country.id, languages)}
		<circle
			cx={country.x}
			cy={country.y}
			r={getDotRadius(2.6, $pageZoom)}
			fill={fillColor === 'none' ? '#ffffff' : fillColor}
			stroke={activeCountryId === country.id ? '#1d4ed8' : '#000'}
			stroke-width={activeCountryId === country.id ? 2 : 1}
			class="country-path"
			class:selected-country={activeCountryId === country.id}
			data-country-id={country.id}
			data-country-name={country.name}
			role="button"
			tabindex="-1"
			aria-pressed={activeCountryId === country.id}
			aria-label={MapHelper.getCountryLabel(country.id, country.name, languages)}
			on:click={(event) => onDotClick(event, country.id)}
			on:keydown={(event) => onCountryKeydown(event, country.id)}
		/>
	{/each}
</svg>

<style>
        .country-path {
                cursor: pointer;
                transition: stroke-width 0.2s ease, filter 0.2s ease;
                touch-action: manipulation;
                pointer-events: fill;
        }

        .country-path:hover {
                stroke-width: 1.5;
        }

        .selected-country {
                filter: drop-shadow(0 0 6px rgba(37, 99, 235, 0.6));
        }
</style>
