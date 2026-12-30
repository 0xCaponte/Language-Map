import { describe, expect, it } from 'vitest';
import { getDotRadius } from '../../src/lib/helpers/ZoomHelper';

describe('getDotRadius', () => {
	it('keeps the size on a page that is not zoomed', () => {
		expect(getDotRadius(7, 1)).toBe(7);
		expect(getDotRadius(7, 0.8)).toBe(7);
	});

	it('makes the dot smaller than the countries around it on a zoomed page', () => {
		expect(getDotRadius(7, 4)).toBe(3.5);
	});

	it('stops making the dot smaller at a certain zoom', () => {
		expect(getDotRadius(7, 10)).toBe(getDotRadius(7, 5));
	});
});
