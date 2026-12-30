/**
 * @fileoverview Zoom of the page with two fingers: keeps the dots of the maps small, and a window readable.
 *
 * The browser enlarges a window together with the page, so only a part of it would be visible.
 */

import { readable } from 'svelte/store';

/**
 * Zoom of the page: 1 is the normal size, 2 is twice as large
 */
export const pageZoom = readable(1, (set) => {
	const view = typeof window === 'undefined' ? null : window.visualViewport;
	if (!view) return;

	const update = () => set(view.scale);
	update();
	view.addEventListener('resize', update);
	return () => view.removeEventListener('resize', update);
});

// From this zoom on, a dot does not get smaller anymore
const SMALLEST_DOT_ZOOM = 5;

/**
 * Size of a dot on a zoomed page. It grows less than the countries, so it covers less of its neighbours.
 *
 * @param radius at the normal size
 * @param zoom
 */
export function getDotRadius(radius: number, zoom: number): number {
	return radius / Math.sqrt(Math.min(Math.max(zoom, 1), SMALLEST_DOT_ZOOM));
}

/**
 * Fits a window (position: fixed) to the visible part of a zoomed page, at its normal size.
 * The user can still zoom in on the window itself.
 *
 * @param element window that covers the page
 * @returns function that stops it
 */
export function fitToZoom(element: HTMLElement): () => void {
	const view = window.visualViewport;
	if (!view || view.scale <= 1.01) return () => {}; // Not zoomed

	let zoom = view.scale;

	const place = () => {
		// Zoomed in further, to read the window: leave it where it is
		if (view.scale > zoom + 0.01) return;
		zoom = view.scale;

		// Cover the visible part, and undo the zoom of the page
		Object.assign(element.style, {
			left: `${view.offsetLeft}px`,
			top: `${view.offsetTop}px`,
			right: 'auto',
			bottom: 'auto',
			width: `${view.width * zoom}px`,
			height: `${view.height * zoom}px`,
			transformOrigin: '0 0',
			transform: `scale(${1 / zoom})`
		});
	};

	place();
	view.addEventListener('resize', place);
	view.addEventListener('scroll', place);
	return () => {
		view.removeEventListener('resize', place);
		view.removeEventListener('scroll', place);
	};
}
