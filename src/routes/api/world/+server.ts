/**
 * @fileoverview Old address of the world map. The map is a static file now.
 * It stays for visitors who still have an older version of the site open.
 */

import { redirect, type RequestHandler } from '@sveltejs/kit';

export const GET: RequestHandler = () => {
	redirect(308, '/data/countries-110m.json');
};
