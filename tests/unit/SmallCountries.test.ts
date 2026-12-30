import { describe, expect, it } from 'vitest';
import { SMALL_COUNTRIES } from '$lib/helpers/SmallCountries';
import { GlobeShapes } from '$lib/helpers/GlobeShapes';
import countryData from '../../src/lib/server/resources/countryData.json';
import world from '../../static/data/countries-110m.json';

describe('SmallCountries', () => {
	it('has every country of the data that the map does not draw, at its position', () => {
		const drawn = new Set(world.objects.countries.geometries.map(({ id }: any) => id));
		const missing = countryData.filter(({ ccn3 }) => !drawn.has(ccn3));

		expect(SMALL_COUNTRIES.map(({ id }) => id).sort()).toEqual(missing.map(({ ccn3 }) => ccn3).sort());
		for (const { ccn3, latlng } of missing) {
			const [longitude, latitude] = SMALL_COUNTRIES.find(({ id }) => id === ccn3)!.position;
			expect(longitude).toBeCloseTo(latlng[1], 1);
			expect(latitude).toBeCloseTo(latlng[0], 1);
		}
	});

	it('is hidden on the other side of the globe', () => {
		const shapes = new GlobeShapes([], { coordinates: [] }, 100, 200);
		shapes.rotate(-103.8, 0); // Singapore in front
		const singapore = shapes.point([103.8, 0])!;
		expect(singapore[0]).toBeCloseTo(200);
		expect(singapore[1]).toBeCloseTo(200);
		expect(shapes.point([103.8, 90 - 1])![1]).toBeLessThan(110); // North is up
		expect(shapes.point([-61, 13])).toBeNull();
	});

	it('gets flat towards the horizon', () => {
		const shapes = new GlobeShapes([], { coordinates: [] }, 100, 200);
		shapes.rotate(0, 0);
		expect(shapes.point([0, 0])![2]).toBeCloseTo(1); // Round in the middle
		expect(shapes.point([60, 0])![2]).toBeCloseTo(0.5);
		expect(shapes.point([89, 0])![2]).toBeLessThan(0.02); // Almost a line
	});
});
