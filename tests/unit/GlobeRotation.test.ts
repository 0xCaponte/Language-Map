import { describe, expect, it } from 'vitest';
import { GlobeRotation } from '$lib/helpers/GlobeRotation';

function flick() {
	const globe = new GlobeRotation();
	globe.grab(0);
	for (let time = 10; time <= 100; time += 10) globe.move(2, 0, time);
	return globe;
}

function coast(globe: GlobeRotation, frame: number) {
	let frames = 0;
	while (globe.coast(frame) && frames < 10000) frames++;
	return frames;
}

describe('GlobeRotation', () => {
	it('keeps spinning after a flick, then stops', () => {
		const globe = flick();
		globe.release(105);
		const start = globe.longitude;
		expect(coast(globe, 16)).toBeLessThan(200);
		expect(globe.longitude).toBeGreaterThan(start + 10);
	});

	it('spins the same distance at 60 Hz and 120 Hz', () => {
		const slow = flick();
		const fast = flick();
		slow.release(105);
		fast.release(105);
		coast(slow, 16);
		coast(fast, 8);
		expect(Math.abs(slow.longitude - fast.longitude)).toBeLessThan(0.1);
	});

	it('does not spin when the finger rests before it is lifted', () => {
		const globe = flick();
		globe.release(400);
		expect(globe.coast(16)).toBe(false);
	});

	it('stops when it is grabbed again', () => {
		const globe = flick();
		globe.release(105);
		globe.grab(120);
		expect(globe.coast(16)).toBe(false);
	});

	it('never turns upside down', () => {
		const globe = new GlobeRotation();
		globe.grab(0);
		globe.move(0, 500, 10);
		expect(globe.tilt).toBe(90);
		globe.move(0, -500, 20);
		expect(globe.tilt).toBe(-90);
	});

	it('turns to a place on the shorter way, and a finger stops it', () => {
		const globe = new GlobeRotation();
		globe.longitude = 170;
		expect(globe.shows([138, 36])).toBe(false);
		globe.turnTo([138, 36]); // Japan
		coast(globe, 16);
		expect(globe.longitude).toBeCloseTo(222);
		expect(globe.tilt).toBeCloseTo(-36);
		expect(globe.shows([138, 36])).toBe(true);
		expect(globe.shows([-60, -10])).toBe(false);

		globe.turnTo([0, 0]);
		globe.coast(100);
		globe.grab(0);
		expect(globe.coast(16)).toBe(false);
	});
});
