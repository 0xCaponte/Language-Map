<script context="module" lang="ts">
	import type Language from '$lib/model/language';

	// Language data already received, so that a language is only downloaded once per visit
	const languageCache = new Map<string, Language>();
</script>

<script lang="ts">
	import { Helper, Badge } from 'flowbite-svelte';
	import { selectedLanguages } from '$lib/store';
	import { ColoringHelper } from '$lib/helpers/ColoringHelper';
	import { createEventDispatcher, onDestroy, onMount } from 'svelte';
	import { get } from 'svelte/store';
	import { RequestHelper } from '$lib/helpers/RequestsHelper';
	import { StringHelper } from '$lib/helpers/StringHelper';
	import { cleanInput, parseLanguageInput } from '$lib/helpers/LanguageInputHelper';

	// Properties exported and accesible to the parent component
	export let placeholder: string = 'What Languages Do You Speak?';
	export let helper: string = 'Separate languages with spaces or commas';
	export let possibleLanguages: string[] = [];
	export let selectedSuggestion: string = '';
	export let initialLanguages: string[] = []; // Languages given by the URL

	// Wait before using a name that can still become a longer one (Tonga, Tongan)
	const AMBIGUOUS_NAME_DELAY = 500;

	let inputRef: HTMLInputElement;
	let text: string = '';
	let invalidLanguages: string[] = [];

	// Languages to show. The last request wins, older responses are ignored.
	let wantedLanguages: string[] | null = null;
	let ambiguousTimer: ReturnType<typeof setTimeout> | undefined;
	let isMounted = false;
	let isInitialized = false;

	const stringHelper: StringHelper = new StringHelper();
	const requestHelper: RequestHelper = new RequestHelper();
	const dispatch = createEventDispatcher();

	onMount(() => {
		text = inputRef.value; // Typed before the page was ready
		isMounted = true;
	});

	onDestroy(() => clearTimeout(ambiguousTimer));

	// The language names are loaded: show the initial selection
	$: if (isMounted && !isInitialized && possibleLanguages.length > 0) {
		isInitialized = true;
		initializeInput();
	}

	// Reactive statement for the selection of a suggestion
	$: if (selectedSuggestion) {
		applySuggestion(selectedSuggestion);
		selectedSuggestion = ''; // clears selection
	}

	/**
	 * Uses the text already typed, else the languages of the URL, else the languages
	 * that were selected before the user visited another page.
	 */
	function initializeInput() {
		if (!text.trim()) {
			const previous = get(selectedLanguages).map((language) => language.name);
			const names = initialLanguages.length ? initialLanguages : previous;
			setText(names.map((name) => `${name}, `).join('')); // The comma ends the name (Tonga, Tongan)
		}
		processInput(true);
	}

	/**
	 * Replaces the text being typed with the suggestion
	 *
	 * @param suggestion
	 */
	function applySuggestion(suggestion: string) {
		const { pendingStart } = parseLanguageInput(text, possibleLanguages);
		setText(`${text.slice(0, pendingStart)}${suggestion} `);
		processInput(true);
		inputRef?.focus();
	}

	/**
	 * Changes the text of the input and places the cursor at the end
	 *
	 * @param newText
	 */
	function setText(newText: string) {
		text = newText;
		if (inputRef && inputRef.value !== newText) {
			inputRef.value = newText;
			if (document.activeElement === inputRef) {
				inputRef.setSelectionRange(newText.length, newText.length);
			}
		}
	}

	/**
	 * Reads the languages in the input and updates the suggestions, the badges and the map.
	 *
	 * @param canFormat false while the user deletes or edits in the middle of the text
	 */
	function processInput(canFormat: boolean) {
		// Names not loaded yet: the input is processed as soon as they are
		if (possibleLanguages.length === 0) return;

		const parsed = parseLanguageInput(text, possibleLanguages);
		invalidLanguages = parsed.invalid;

		// Tidy up the text: commas and capital letters
		if (canFormat && parsed.isComplete) {
			setText(parsed.formatted);
		}

		// The parent passes this text to the suggestions
		dispatch('updateInputValue', parsed.pending);

		// Wait a moment if the name can still become a longer one
		clearTimeout(ambiguousTimer);
		if (parsed.isAmbiguous && canFormat) {
			ambiguousTimer = setTimeout(() => showLanguages(parsed.languages), AMBIGUOUS_NAME_DELAY);
		} else {
			showLanguages(parsed.languages);
		}
	}

	/**
	 * Shows the languages on the map, after downloading the data that is still missing
	 *
	 * @param names
	 */
	async function showLanguages(names: string[]) {
		// Already on the map
		if (names.join() === wantedLanguages?.join() && names.every((name) => languageCache.has(name))) {
			return;
		}
		wantedLanguages = names;

		// Download the languages that are missing
		if (names.some((name) => !languageCache.has(name))) {
			const languages = await requestHelper.fetchLanguageData(names);
			languages.forEach((language) => languageCache.set(language.name.toLowerCase(), language));

			// The input changed in the meantime
			if (wantedLanguages !== names) return;
		}

		// Update the colors first, the map uses them when the store changes
		const languages = names.flatMap((name) => languageCache.get(name) ?? []);
		ColoringHelper.assignColors(languages);
		selectedLanguages.set(languages);
	}

	/**
	 * Processes every change made by the user
	 *
	 * @param {Event} event - Input event from the language input field.
	 */
	function onInput(event: Event): void {
		const input = event.target as HTMLInputElement;
		const cursor = input.selectionStart ?? input.value.length;
		const isAtEnd = cursor === input.value.length;

		// Clean invalid chars and repeated spaces, without moving the cursor
		const cleaned = cleanInput(input.value);
		if (cleaned !== input.value) {
			const newCursor = isAtEnd ? cleaned.length : cleanInput(input.value.slice(0, cursor)).length;
			input.value = cleaned;
			input.setSelectionRange(newCursor, newCursor);
		}

		// Do not tidy up the text while the user deletes, it would undo the change
		const isDeleting =
			(event as InputEvent).inputType?.startsWith('delete') || cleaned.length < text.length;
		text = cleaned;

		processInput(isAtEnd && !isDeleting);
	}
</script>

<input
	bind:this={inputRef}
	autocomplete="off"
	autocapitalize="off"
	autocorrect="off"
	spellcheck="false"
	aria-label={placeholder}
	on:input={onInput}
	class="text-lg text-center bg-white border border-sky-300 focus:border-sky-500 border-2 shadow-md w-full mx-auto px-4 py-2 rounded-lg focus:outline-none"
	{placeholder}
/>

<!-- Helper and Invalid Input Badges -->
<!-- role="status": screen readers read the unknown words aloud -->
<div class="flex flex-col items-center mt-2" style="min-height: 1.5rem;" role="status">
	{#if invalidLanguages.length > 0}
		<div class="flex flex-wrap justify-center gap-2">
			<span class="sr-only">Unknown language:</span>
			{#each invalidLanguages as invalidLang}
				<Badge color="red">{invalidLang}</Badge>
			{/each}
		</div>
	{:else}
		<Helper class="text-xs text-center" color="disabled">{helper}</Helper>
	{/if}
</div>
