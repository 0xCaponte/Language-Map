import { describe, expect, it } from 'vitest';
import { GET } from '$lib/../routes/api/world/+server';

describe('API /api/world', () => {
	it('sends older versions of the site to the static map file', () => {
		let response: any;
		try {
			GET({} as any);
		} catch (error) {
			response = error;
		}
		expect(response).toMatchObject({ status: 308, location: '/data/countries-110m.json' });
	});
});
