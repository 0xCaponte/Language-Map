/**
 * @fileoverview Fast shapes for the rotating globe.
 *
 * d3 recalculates, clips and refines every country on each frame. That is only necessary for the
 * parts of a country that cross the horizon. The others are a rotation of points that never change, so the
 * points are prepared once and the shape is calculated directly.
 */

import { geoInterpolate, geoOrthographic, geoPath } from 'd3-geo';

type Position = number[];

// Long lines are curves on the globe: add a point at least every 3 degrees
const MAX_STEP = 3;
const RADIANS = Math.PI / 180;

/** x, y, z of each point on a sphere of radius 1 */
type Line = Float64Array;

interface Part {
	polygon: { type: 'Polygon'; coordinates: Position[][] };
	rings: Line[];
}

/**
 * Prepares a line of the map: adds the points of the curve and converts them to x, y and z
 *
 * @param positions longitude and latitude of each point
 * @returns x, y and z of all points, one after the other
 */
function toLine(positions: Position[]): Line {
	const points: Position[] = [];
	positions.forEach((position, index) => {
		const previous = positions[index - 1];
		if (previous) {
			// Fill long distances with points on the shortest way between both ends
			const steps = Math.ceil(distance(previous, position) / MAX_STEP);
			const interpolate = geoInterpolate(
				previous as [number, number],
				position as [number, number]
			);
			for (let step = 1; step < steps; step++) points.push(interpolate(step / steps));
		}
		points.push(position);
	});

	// One flat list is faster to read on each frame than a list of points
	const line = new Float64Array(points.length * 3);
	points.forEach((point, index) => line.set(toVector(point), index * 3));
	return line;
}

/**
 * Converts a position to a point on a sphere of radius 1
 *
 * @param position longitude and latitude in degrees
 * @returns x, y and z
 */
function toVector([longitude, latitude]: Position): [number, number, number] {
	const cos = Math.cos(latitude * RADIANS);
	return [
		cos * Math.cos(longitude * RADIANS),
		cos * Math.sin(longitude * RADIANS),
		Math.sin(latitude * RADIANS)
	];
}

/**
 * Calculates the angle between two points
 *
 * @param a
 * @param b
 * @returns angle in degrees
 */
function distance(a: Position, b: Position): number {
	const [ax, ay, az] = toVector(a);
	const [bx, by, bz] = toVector(b);
	return Math.acos(Math.max(-1, Math.min(1, ax * bx + ay * by + az * bz))) / RADIANS;
}

export class GlobeShapes {
	private readonly countries: Part[][]; // One part for each island
	private readonly borders: Line[];
	private readonly path;
	private readonly projection;

	// Current rotation: how much of x, y and z of a point goes right, down and to the front
	private right = [0, 1];
	private down = [0, 0, -1];
	private front = [1, 0, 0];

	/**
	 * Prepares the points of all countries and borders once, before the first frame
	 *
	 * @param countries GeoJSON of the countries
	 * @param borders GeoJSON lines of the borders
	 * @param radius radius of the globe in the SVG
	 * @param center x and y of the center in the SVG
	 */
	constructor(
		countries: any[],
		borders: any,
		private readonly radius: number,
		private readonly center: number
	) {
		this.projection = geoOrthographic().scale(radius).translate([center, center]);
		this.path = geoPath().projection(this.projection).digits(1);
		this.countries = countries.map(({ geometry }) => {
			// A country is one polygon, or several if it has islands
			const polygons: Position[][][] =
				geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
			return polygons.map((coordinates) => ({
				polygon: { type: 'Polygon', coordinates },
				rings: coordinates.map(toLine)
			}));
		});
		this.borders = borders.coordinates.map(toLine);
	}

	/**
	 * Turns the globe. The next shapes use this rotation.
	 *
	 * @param longitude rotation in degrees
	 * @param tilt rotation in degrees
	 */
	public rotate(longitude: number, tilt: number): void {
		this.projection.rotate([longitude, tilt]);

		// The same rotation for the points prepared here
		const cosL = Math.cos(longitude * RADIANS);
		const sinL = Math.sin(longitude * RADIANS);
		const cosT = Math.cos(tilt * RADIANS);
		const sinT = Math.sin(tilt * RADIANS);
		this.right = [sinL, cosL];
		this.front = [cosL * cosT, -sinL * cosT, -sinT];
		this.down = [-cosL * sinT, sinL * sinT, -cosT];
	}

	/**
	 * Shape of a country. It is empty when the country is on the other side of the globe.
	 *
	 * @param index place of the country in the list given to the constructor
	 * @returns SVG path
	 */
	public country(index: number): string {
		return this.countries[index].map((part) => this.part(part)).join('');
	}

	/**
	 * Shape of one part of a country. Only the parts that cross the horizon need d3.
	 *
	 * @param part
	 * @returns SVG path, empty if the part is not visible
	 */
	private part({ polygon, rings }: Part): string {
		const [fx, fy, fz] = this.front;
		let hasVisible = false;
		let hasHidden = false;

		// Look for points on both sides of the horizon
		for (const ring of rings) {
			for (let i = 0; i < ring.length; i += 3) {
				if (ring[i] * fx + ring[i + 1] * fy + ring[i + 2] * fz > 0) hasVisible = true;
				else hasHidden = true;

				// The horizon cuts this part, so d3 has to clip it
				if (hasVisible && hasHidden) return this.path(polygon) ?? '';
			}
		}

		if (!hasVisible) return '';

		// Completely visible. The last point repeats the first one, and Z closes the shape.
		return rings.map((ring) => `${this.draw(ring, ring.length - 3)}Z`).join('');
	}

	/**
	 * Calculates the place of a point on the screen
	 *
	 * @param position longitude and latitude
	 * @returns x, y and how much it faces the viewer (1 in the middle of the globe, 0 at the
	 * horizon), or null when the point is on the other side of the globe
	 */
	public point(position: Position): [number, number, number] | null {
		const [x, y, z] = toVector(position);
		const { radius, center, right, down, front } = this;

		// Negative means that it points away from the viewer
		const facing = x * front[0] + y * front[1] + z * front[2];
		if (facing <= 0) return null;

		return [
			center + radius * (x * right[0] + y * right[1]),
			center + radius * (x * down[0] + y * down[1] + z * down[2]),
			facing
		];
	}

	/**
	 * Shape of the visible part of all borders
	 *
	 * @returns SVG path
	 */
	public border(): string {
		return this.borders.map((line) => this.draw(line, line.length)).join('');
	}

	/**
	 * Draws the points of a line that are on the visible side
	 *
	 * @param line
	 * @param end position in the line at which to stop
	 * @returns SVG path
	 */
	private draw(line: Line, end: number): string {
		const { radius, center } = this;
		const [rx, ry] = this.right;
		const [dx, dy, dz] = this.down;
		const [fx, fy, fz] = this.front;
		let shape = '';
		let command = 'M';

		for (let i = 0; i < end; i += 3) {
			const x = line[i];
			const y = line[i + 1];
			const z = line[i + 2];

			// Behind the horizon: lift the pen, the next visible point starts a new line
			if (x * fx + y * fy + z * fz <= 0) {
				command = 'M';
				continue;
			}

			// Position on the screen, with one decimal
			const px = Math.round((center + radius * (x * rx + y * ry)) * 10) / 10;
			const py = Math.round((center + radius * (x * dx + y * dy + z * dz)) * 10) / 10;
			shape += `${command}${px},${py}`;
			command = 'L';
		}
		return shape;
	}
}
