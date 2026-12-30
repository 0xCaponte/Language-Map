<script lang="ts">
	import { selectedCountry } from '$lib/store';
	import type Language from '$lib/model/language';
	import { MapHelper } from '$lib/helpers/MapHelper';
	import { GlobeRotation } from '$lib/helpers/GlobeRotation';
	import { GlobeShapes } from '$lib/helpers/GlobeShapes';
	import {
		onCountryClick,
		onCountryKeydown,
		onDotClick,
		onMapPress
	} from '$lib/helpers/CountrySelectionHelper';
	import { onDestroy, onMount } from 'svelte';
	import { geoCentroid } from 'd3-geo';
	import { SMALL_COUNTRIES } from '$lib/helpers/SmallCountries';
	import { getDotRadius, pageZoom } from '$lib/helpers/ZoomHelper';
	import Icon from './Icon.svelte';

	export let worldData: any;
	export let languages: Language[];

	let activeCountryId: string | null = null;
	$: activeCountryId = $selectedCountry?.countryId ?? null;

	// Calculate Globe Radious
	const padding = 50;
	const viewBoxSize = 960;
	const radius = (viewBoxSize - 2 * padding) / 2;
	const center = viewBoxSize / 2;

	// Map setup & rendering
	const countries = MapHelper.processCountries(worldData);
	const shapes = new GlobeShapes(countries, MapHelper.processBorders(worldData), radius, center);

	// The shapes are written straight to the page, at most once per frame.
	// Colors and selection stay in the template, so they do not run while the globe turns.
	let svg: SVGSVGElement;
	let bordersPath: SVGPathElement;
	const countryPaths: SVGPathElement[] = [];
	const tapAreas: SVGCircleElement[] = [];
	const dots: SVGEllipseElement[] = [];
	const DOT_RADIUS = 6;
	const drawnShapes: string[] = [];

	const rotation = new GlobeRotation();
	let frame = 0;
	let isCoasting = false;
	let lastFrameTime = 0;

	// Drag state
	const DRAG_THRESHOLD = 6; // px on the screen, a shorter movement is a tap
	let pointerId: number | null = null;
	let isDragging = false;
	let last = { x: 0, y: 0 };

	/**
	 * Draws the globe with the current rotation
	 */
	function draw() {
		shapes.rotate(rotation.longitude, rotation.tilt);

		// Countries, only if their shape changed
		countryPaths.forEach((element, index) => {
			const shape = shapes.country(index);
			if (shape !== drawnShapes[index]) {
				element.setAttribute('d', shape);
				element.style.visibility = shape ? '' : 'hidden'; // The Tab key skips the other side of the globe
			}
			drawnShapes[index] = shape;
		});

		bordersPath.setAttribute('d', shapes.border());

		// Dots of the small countries, hidden on the other side of the globe
		const dotRadius = getDotRadius(DOT_RADIUS, $pageZoom);
		SMALL_COUNTRIES.forEach(({ position }, index) => {
			const point = shapes.point(position);
			for (const circle of [tapAreas[index], dots[index]]) {
				circle.style.display = point ? '' : 'none';
				if (!point) continue;
				circle.setAttribute('cx', point[0].toFixed(1));
				circle.setAttribute('cy', point[1].toFixed(1));
			}
			if (!point) return;

			// A dot lies flat on the globe like the countries, so it gets thinner towards the horizon
			const [x, y, facing] = point;
			const angle = (Math.atan2(y - center, x - center) * 180) / Math.PI;
			dots[index].setAttribute('rx', (dotRadius * facing).toFixed(1));
			dots[index].setAttribute('ry', dotRadius.toFixed(1));
			dots[index].setAttribute(
				'transform',
				`rotate(${angle.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`
			);
		});
	}

	/**
	 * Asks for a new frame, unless one is already on its way
	 */
	function requestDraw() {
		if (!frame) frame = requestAnimationFrame(onFrame);
	}

	/**
	 * Moves the globe if it is spinning or turning, and draws it
	 *
	 * @param time ms, given by the browser
	 */
	function onFrame(time: number) {
		frame = 0;
		if (isCoasting) {
			isCoasting = rotation.coast(Math.min(time - lastFrameTime, 64));
			lastFrameTime = time;
		}
		draw();
		if (isCoasting) requestDraw();
	}

	// Draw the dots again when the page is zoomed
	$: if (svg && $pageZoom) requestDraw();

	// Turn to the languages that the user adds
	let shownLanguages: string[] = [];
	$: if (svg) turnToNewLanguage(languages);

	/**
	 * Finds the place of a country on the globe
	 *
	 * @param countryId
	 * @returns longitude and latitude, or undefined if the map does not have it
	 */
	function placeOf(countryId: string | undefined): number[] | undefined {
		const country = countries.find(({ id }: any) => id === countryId);
		if (country) return geoCentroid(country);
		return SMALL_COUNTRIES.find(({ id }) => id === countryId)?.position;
	}

	/**
	 * Turns the globe to the language that was added last: to its country with the most speakers,
	 * unless that country is already in view.
	 *
	 * @param current selected languages
	 */
	function turnToNewLanguage(current: Language[]) {
		const added = current.filter(({ name }) => !shownLanguages.includes(name)).pop();
		shownLanguages = current.map(({ name }) => name);
		if (!added || pointerId !== null) return;

		// Country with the most speakers that has a place on the map
		const main = [...added.countries]
			.sort((a, b) => b.getSpeakers(added.name) - a.getSpeakers(added.name))
			.map(({ countryId }) => placeOf(countryId))
			.find(Boolean);
		if (main && !rotation.shows(main)) turnTo(main);
	}

	// Turn to the country that the user opens
	let isTapped = false;
	$: if (svg) turnToSelectedCountry(activeCountryId);

	/**
	 * Turns the globe to a country opened by its address (/country/malta) or with the keyboard.
	 * After a tap the globe stays where it is, because the country is already in view.
	 *
	 * @param countryId
	 */
	function turnToSelectedCountry(countryId: string | null) {
		if (!countryId) return;
		const place = placeOf(countryId);
		if (place && !isTapped) turnTo(place);
		isTapped = false;
	}

	/**
	 * Starts the turn of the globe to a place
	 *
	 * @param place longitude and latitude
	 */
	function turnTo(place: number[]) {
		rotation.turnTo(place);

		// Without animation if the user asked the device for less movement
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) rotation.coast(Infinity);

		isCoasting = true;
		lastFrameTime = performance.now();
		requestDraw();
	}

	/**
	 * A finger or the mouse button goes down on the globe
	 *
	 * @param event
	 */
	function onPointerDown(event: PointerEvent) {
		onMapPress(event);
		if (!event.isPrimary) pointerId = null; // Two fingers zoom the page, they do not turn the globe
		if (pointerId !== null || !event.isPrimary || event.button !== 0) return;
		pointerId = event.pointerId;
		isDragging = isCoasting; // A tap on a spinning globe only stops it
		isCoasting = false;
		last = { x: event.clientX, y: event.clientY };
		rotation.grab(event.timeStamp);
	}

	/**
	 * Turns the globe with the finger or the mouse
	 *
	 * @param event
	 */
	function onPointerMove(event: PointerEvent) {
		if (event.pointerId !== pointerId) return;
		if (event.pointerType === 'mouse' && event.buttons === 0) {
			// The button was released outside the globe
			pointerId = null;
			isDragging = false;
			return;
		}

		const dx = event.clientX - last.x;
		const dy = event.clientY - last.y;

		// Short movements are part of a tap
		if (!isDragging) {
			if (Math.hypot(dx, dy) * $pageZoom < DRAG_THRESHOLD) return;
			isDragging = true;
			last = { x: event.clientX, y: event.clientY };
			rotation.grab(event.timeStamp);
		}

		// Keep following the finger outside the globe
		if (!svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);
		if (last.x === event.clientX && last.y === event.clientY) return;

		// Degrees per pixel, so that the globe stays under the finger at any size
		const box = svg.getBoundingClientRect();
		const pixelRadius = (radius * Math.min(box.width, box.height)) / viewBoxSize;
		const degrees = 180 / (Math.PI * pixelRadius);
		rotation.move(dx * degrees, -dy * degrees, event.timeStamp);
		last = { x: event.clientX, y: event.clientY };
		requestDraw();
	}

	/**
	 * The finger is lifted. After a drag the globe keeps spinning for a moment.
	 *
	 * @param event
	 */
	function onPointerEnd(event: PointerEvent) {
		if (event.pointerId !== pointerId) return;
		pointerId = null;
		if (!isDragging || event.type === 'pointercancel') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		// Keep spinning after a flick
		rotation.release(event.timeStamp);
		isCoasting = true;
		lastFrameTime = performance.now();
		requestDraw();
	}

	/**
	 * The browser sends a click after a drag. It must not open the country.
	 *
	 * @param event
	 */
	function onClickCapture(event: MouseEvent) {
		if (isDragging && event.detail > 0) {
			event.stopPropagation();
			event.preventDefault();
		}
		const isCountry = (event.target as Element).classList.contains('country-path');
		isTapped = isCountry && !isDragging && event.detail > 0;
		isDragging = false;
	}

	/**
	 * Browsers do not apply touch-action to the shapes inside an SVG, so the page is kept still here.
	 * A touch on the empty corners has the SVG itself as target and scrolls the page.
	 *
	 * @param event
	 */
	function onTouchMove(event: TouchEvent) {
		const isOneFinger = event.touches.length === 1; // Two fingers zoom
		if (isOneFinger && event.target !== svg && event.cancelable) event.preventDefault();
	}

	onMount(() => {
		draw();
		svg.addEventListener('touchmove', onTouchMove, { passive: false });
	});
	onDestroy(() => {
		if (frame) cancelAnimationFrame(frame);
	});
</script>

<div class="container">
	<div class="svg-container">
		<!-- svelte-ignore a11y_no_static_element_interactions a11y_click_events_have_key_events -->
		<svg
			bind:this={svg}
			width="100%"
			height="100%"
			viewBox="0 0 960 960"
			preserveAspectRatio="xMidYMid meet"
			class="globe"
			on:pointerdown={onPointerDown}
			on:pointermove={onPointerMove}
			on:pointerup={onPointerEnd}
			on:pointercancel={onPointerEnd}
			on:click|capture={onClickCapture}
		>
			<!-- Globe outline with transparent fill -->
			<circle cx={center} cy={center} r={radius} fill="rgba(0,0,0,0)" stroke="#000" class="globe-path" />

			<!-- Small countries: a larger area to tap, below the other countries -->
			{#each SMALL_COUNTRIES as country, index}
				<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
				<circle
					bind:this={tapAreas[index]}
					r="20"
					fill="transparent"
					class="country-path"
					on:click={(event) => onDotClick(event, country.id)}
				/>
			{/each}

                        <!--Countries. The Tab key skips them, the lists of the languages open them too -->
                        {#each countries as country, index}
                                {@const fillColor = MapHelper.getCountryFillColor(country.id, languages)}
                                {@const isDefaultFill = !fillColor || fillColor === 'none'}
                                <path
                                        bind:this={countryPaths[index]}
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
                        <path bind:this={bordersPath} fill="none" stroke="#1f2933" stroke-width="0.7" pointer-events="none" />

			<!-- Small countries -->
			{#each SMALL_COUNTRIES as country, index}
				{@const fillColor = MapHelper.getCountryFillColor(country.id, languages)}
				<ellipse
					bind:this={dots[index]}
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
        </div>

	<!-- Rotation icons -->
	<div class="icons">
		<Icon
			name="reply"
			size={null}
			color="darkgray"
			class="w-4 sm:w-6 sm:h-6 md:w-8 h-8"
			style="transform: rotate(230deg);"
		/>
		<Icon
			name="reply"
			size={null}
			color="darkgray"
			class="w-4 sm:w-6 sm:h-6 md:w-8 h-8"
			style="transform: rotate(50deg);"
		/>
	</div>
</div>

<style>
        .container {
                position: relative; /* This makes it a reference for absolutely positioned children */
                overflow: hidden;
        }

        .icons {
                position: absolute;
                left: 0;
                right: 0;
                bottom: 40%;
                display: flex;
                justify-content: space-between;
                padding: 0 50;
                pointer-events: none !important;
        }

        /* A phone in landscape: leave room around the globe to scroll the page */
        @media (orientation: landscape) and (max-height: 500px) {
                .globe {
                        max-height: 85vh;
                        max-height: 85svh;
                }
        }

        .globe {
                display: block;
                user-select: none;
                -webkit-user-select: none;
                -webkit-tap-highlight-color: transparent;
        }

        .country-path {
                cursor: pointer;
                transition: stroke-width 0.2s ease, filter 0.2s ease;
                pointer-events: fill;
        }

        .country-path:hover {
                stroke-width: 1.5;
        }

        .selected-country {
                filter: drop-shadow(0 0 6px rgba(37, 99, 235, 0.6));
        }
</style>
