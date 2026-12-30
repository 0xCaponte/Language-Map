/**
 * @fileoverview Keeps a window readable while the page is zoomed with two fingers.
 *
 * The browser enlarges a window together with the page, so only a part of it would be visible.
 */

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
