import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { geoOrthographic, geoPath } from 'd3-geo';
import { MapHelper } from '$lib/helpers/MapHelper';
import { GlobeShapes } from '$lib/helpers/GlobeShapes';

const world = JSON.parse(readFileSync('src/lib/server/resources/countries-110m.json', 'utf-8'));
const countries = MapHelper.processCountries(world);
const shapes = new GlobeShapes(countries, MapHelper.processBorders(world), 430, 480);

function bounds(shape: string): number[] | null {
	const points = [...shape.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
	if (!points.length) return null;
	const xs = points.map((point) => point[0]);
	const ys = points.map((point) => point[1]);
	return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

describe('GlobeShapes', () => {
	it.each([
		[0, 0],
		[-100, 40],
		[170, -65],
		[75, 90],
		[-725, -90]
	])('draws every country in the same place as d3 (rotation %i, %i)', (longitude, tilt) => {
		const projection = geoOrthographic().scale(430).translate([480, 480]);
		const path = geoPath().projection(projection.rotate([longitude, tilt]));
		shapes.rotate(longitude, tilt);

		countries.forEach((country: any, index: number) => {
			const expected = bounds(path(country) ?? '');
			const actual = bounds(shapes.country(index));
			if (!expected || !actual) {
				expect(actual, country.properties.name).toEqual(expected);
				return;
			}
			actual.forEach((value, side) =>
				expect(Math.abs(value - expected[side]), country.properties.name).toBeLessThan(1)
			);
		});
	});

	it('only draws the borders on the visible side', () => {
		const length = (longitude: number) => {
			shapes.rotate(longitude, 0);
			return shapes.border().length;
		};
		// Hardly any borders are visible above the Pacific, many above Africa
		expect(length(160)).toBeLessThan(length(-20) / 3);
	});
});
