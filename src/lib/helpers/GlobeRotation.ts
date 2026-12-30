/**
 * @fileoverview Movement of the globe: follows the finger and keeps spinning for a moment
 * after a flick, as a native map does. It has no access to the DOM.
 */

const MAX_TILT = 90;
const SAMPLE_WINDOW = 80; // ms of movement used to calculate the speed of a flick
const FRICTION = 325; // ms, a higher value spins for longer
const MIN_SPEED = 0.004; // degrees per ms
const TURN_TIME = 900; // ms to turn to a place
const MAX_TURN_TILT = 50; // Keeps the globe upright for places near the poles
const RADIANS = Math.PI / 180;

export class GlobeRotation {
	/** Longitude and tilt in degrees */
	public longitude = 0;
	public tilt = 0;

	// Speed of the spin after a flick, in degrees per ms
	private velocity = { longitude: 0, tilt: 0 };
	// Turn in progress: start, degrees to move and time since the start
	private target: { from: number[]; way: number[]; elapsed: number } | null = null;
	// Last positions of the finger, to calculate the speed of a flick
	private samples: { time: number; longitude: number; tilt: number }[] = [];

	/**
	 * Holds the globe with a finger or the mouse. It stops any movement.
	 *
	 * @param time ms
	 */
	public grab(time: number): void {
		this.target = null;
		this.velocity = { longitude: 0, tilt: 0 };
		this.samples = [{ time, longitude: this.longitude, tilt: this.tilt }];
	}

	/**
	 * Moves the globe with the finger
	 *
	 * @param longitude degrees to add
	 * @param tilt degrees to add
	 * @param time ms
	 */
	public move(longitude: number, tilt: number, time: number): void {
		this.turn(longitude, tilt);
		this.samples.push({ time, longitude: this.longitude, tilt: this.tilt });

		// Keep only the last moments, an older movement says nothing about the flick
		while (this.samples.length > 2 && time - this.samples[0].time > SAMPLE_WINDOW) {
			this.samples.shift();
		}
	}

	/**
	 * Lets the globe go. It keeps the speed of the last movement.
	 *
	 * @param time ms
	 */
	public release(time: number): void {
		const first = this.samples[0];
		const last = this.samples[this.samples.length - 1];
		const elapsed = last && first ? last.time - first.time : 0;

		// The finger stopped before it was lifted
		if (elapsed <= 0 || time - last.time > SAMPLE_WINDOW) return;

		this.velocity = {
			longitude: (last.longitude - first.longitude) / elapsed,
			tilt: (last.tilt - first.tilt) / elapsed
		};
	}

	/**
	 * Checks if a place is well inside the visible side
	 *
	 * @param place longitude and latitude
	 * @returns true if the globe does not need to turn
	 */
	public shows([longitude, latitude]: number[]): boolean {
		// Cosine of the angle between the place and the center of the visible side
		const cosine =
			Math.sin(-this.tilt * RADIANS) * Math.sin(latitude * RADIANS) +
			Math.cos(this.tilt * RADIANS) *
				Math.cos(latitude * RADIANS) *
				Math.cos((longitude + this.longitude) * RADIANS);
		return cosine > 0.7; // About 45 degrees from the center
	}

	/**
	 * Starts to turn to a place, on the shorter way. `coast` moves the globe.
	 *
	 * @param place longitude and latitude
	 */
	public turnTo([longitude, latitude]: number[]): void {
		const tilt = Math.max(-MAX_TURN_TILT, Math.min(MAX_TURN_TILT, -latitude));

		// Shorter way around the globe, from -180 to 180 degrees
		const way = (((-longitude - this.longitude) % 360) + 540) % 360 - 180;
		this.velocity = { longitude: 0, tilt: 0 };
		this.target = { from: [this.longitude, this.tilt], way: [way, tilt - this.tilt], elapsed: 0 };
	}

	/**
	 * Advances the spin, or the turn to a place
	 *
	 * @param elapsed ms since the last step
	 * @returns false when the globe has stopped
	 */
	public coast(elapsed: number): boolean {
		// Turn to a place: fast at the beginning and slow at the end
		if (this.target) {
			const { from, way } = this.target;
			this.target.elapsed += elapsed;
			const progress = Math.min(1, this.target.elapsed / TURN_TIME);
			const eased = 1 - (1 - progress) ** 3;
			this.longitude = from[0] + way[0] * eased;
			this.tilt = from[1] + way[1] * eased;
			if (progress === 1) this.target = null;
			return progress < 1;
		}

		// Spin after a flick, until it is too slow to notice
		const { longitude, tilt } = this.velocity;
		if (Math.hypot(longitude, tilt) < MIN_SPEED) return false;

		// Exact integral of the decay, so that the distance does not depend on the frame rate
		const decay = Math.exp(-elapsed / FRICTION);
		const distance = FRICTION * (1 - decay);
		this.turn(longitude * distance, tilt * distance);
		this.velocity = { longitude: longitude * decay, tilt: tilt * decay };
		return true;
	}

	/**
	 * Adds degrees to the rotation. The tilt stops at the poles.
	 *
	 * @param longitude
	 * @param tilt
	 */
	private turn(longitude: number, tilt: number): void {
		this.longitude += longitude;
		this.tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, this.tilt + tilt));
	}
}
