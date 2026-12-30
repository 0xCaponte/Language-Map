<!-- SVG paths and markup copied from flowbite-svelte-icons 2.0.2 (MIT, https://github.com/themesberg/flowbite-svelte-icons). -->
<script module>
	const sizes = { sm: 'w-4 h-4', md: 'w-5 h-5', lg: 'w-6 h-6' };

	const stroke = { stroke: 'currentColor', 'stroke-linecap': /** @type {const} */ ('round') };
	const round = {
		...stroke,
		'stroke-linejoin': /** @type {const} */ ('round'),
		'stroke-width': '2'
	};

	/** @type {Record<string, { label: string; outline?: boolean; path: import('svelte/elements').SVGAttributes<SVGPathElement> }>} */
	const icons = {
		reply: {
			label: 'reply outline',
			outline: true,
			path: {
				...round,
				d: 'M14.5 8.046H11V6.119c0-.921-.9-1.446-1.524-.894l-5.108 4.49a1.2 1.2 0 0 0 0 1.739l5.108 4.49c.624.556 1.524.027 1.524-.893v-1.928h2a3.023 3.023 0 0 1 3 3.046V19a5.593 5.593 0 0 0-1.5-10.954Z'
			}
		},
		'angle-down': {
			label: 'angle down outline',
			outline: true,
			path: { ...round, d: 'm19 9-7 7-7-7' }
		},
		'share-nodes': {
			label: 'share nodes solid',
			path: {
				d: 'M17.5 3a3.5 3.5 0 0 0-3.456 4.06L8.143 9.704a3.5 3.5 0 1 0-.01 4.6l5.91 2.65a3.5 3.5 0 1 0 .863-1.805l-5.94-2.662a3.53 3.53 0 0 0 .002-.961l5.948-2.667A3.5 3.5 0 1 0 17.5 3Z'
			}
		},
		twitter: {
			label: 'twitter solid',
			path: {
				'fill-rule': 'evenodd',
				d: 'M22 5.892a8.178 8.178 0 0 1-2.355.635 4.074 4.074 0 0 0 1.8-2.235 8.343 8.343 0 0 1-2.605.981A4.13 4.13 0 0 0 15.85 4a4.068 4.068 0 0 0-4.1 4.038c0 .31.035.618.105.919A11.705 11.705 0 0 1 3.4 4.734a4.006 4.006 0 0 0 1.268 5.392 4.165 4.165 0 0 1-1.859-.5v.05A4.057 4.057 0 0 0 6.1 13.635a4.192 4.192 0 0 1-1.856.07 4.108 4.108 0 0 0 3.831 2.807A8.36 8.36 0 0 1 2 18.184 11.732 11.732 0 0 0 8.291 20 11.502 11.502 0 0 0 19.964 8.5c0-.177 0-.349-.012-.523A8.143 8.143 0 0 0 22 5.892Z',
				'clip-rule': 'evenodd'
			}
		},
		globe: {
			label: 'globe outline',
			outline: true,
			path: {
				...stroke,
				'stroke-width': '2',
				d: 'M4.37 7.657c2.063.528 2.396 2.806 3.202 3.87 1.07 1.413 2.075 1.228 3.192 2.644 1.805 2.289 1.312 5.705 1.312 6.705M20 15h-1a4 4 0 0 0-4 4v1M8.587 3.992c0 .822.112 1.886 1.515 2.58 1.402.693 2.918.351 2.918 2.334 0 .276 0 2.008 1.972 2.008 2.026.031 2.026-1.678 2.026-2.008 0-.65.527-.9 1.177-.9H20M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z'
			}
		}
	};
</script>

<script>
	/** @type {'reply' | 'angle-down' | 'share-nodes' | 'twitter' | 'globe'} */
	export let name;
	/** @type {'sm' | 'md' | 'lg' | null} null: the size comes from `class` only */
	export let size = 'md';
	export let color = 'currentColor';
	let className = '';
	export { className as class };

	$: icon = icons[name];
	$: classes = ['shrink-0', size && sizes[size], className].filter(Boolean).join(' ');
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	fill={icon.outline ? 'none' : color}
	color={icon.outline ? color : undefined}
	{...$$restProps}
	class={classes}
	aria-label={icon.label}
	viewBox="0 0 24 24"
>
	<path {...icon.path} />
</svg>
