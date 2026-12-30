/**
 * @fileoverview Selection of a country, shared by the flat map and the globe
 */

import { selectedCountry } from '$lib/store';
import CountryLookupHelper from './CountryLookupHelper';

// Where the finger or the mouse last touched the map. A phone moves the position of the click.
let pressed = { x: 0, y: 0 };

/**
 * Remembers where the user touches the map
 *
 * @param event
 */
export function onMapPress(event: PointerEvent): void {
	pressed = { x: event.clientX, y: event.clientY };
}

/**
 * Shows the details of a country, if there is data for it
 *
 * @param countryId
 */
export async function selectCountry(countryId: string | undefined): Promise<void> {
	const country = await CountryLookupHelper.getCountryById(countryId);
	if (country) selectedCountry.set(country);
}

/**
 * Click on a country of the map
 *
 * @param event
 * @param countryId
 */
export function onCountryClick(event: MouseEvent, countryId: string | undefined): void {
	event.stopPropagation();

	// Focus the country for the keyboard, without moving the page
	if (event.currentTarget instanceof SVGElement) {
		event.currentTarget.focus({ preventScroll: true });
	}
	void selectCountry(countryId);
}

/**
 * Click on the dot of a small country, or next to it. Dots can overlap, so the nearest one counts.
 *
 * @param event
 * @param countryId country of the dot that received the click
 */
export function onDotClick(event: MouseEvent, countryId: string): void {
	const svg = (event.currentTarget as SVGElement).ownerSVGElement;

	// A click made by a screen reader has no position (detail 0): keep the given country
	if (svg && event.detail > 0) {
		let shortest = Infinity;
		const dots = 'circle[data-country-id], ellipse[data-country-id]'; // Flat map and globe
		svg.querySelectorAll<SVGGraphicsElement>(dots).forEach((dot) => {
			if (dot.style.display === 'none') return; // On the other side of the globe

			// Distance from the finger to the center of the dot
			const box = dot.getBoundingClientRect();
			const distance = Math.hypot(
				box.x + box.width / 2 - pressed.x,
				box.y + box.height / 2 - pressed.y
			);

			if (distance >= shortest) return;
			shortest = distance;
			countryId = dot.dataset.countryId!;
		});
	}
	onCountryClick(event, countryId);
}

/**
 * Selects the focused country with Enter or Space, like a button
 *
 * @param event
 * @param countryId
 */
export function onCountryKeydown(event: KeyboardEvent, countryId: string | undefined): void {
	if (event.key === 'Enter' || event.key === ' ') {
		event.preventDefault(); // Space would also scroll the page
		void selectCountry(countryId);
	}
}
