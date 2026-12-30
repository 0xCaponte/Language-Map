<script lang="ts">
	import { onMount } from 'svelte';
	import { StringHelper } from '$lib/helpers/StringHelper';
	import { isLanguage, suggestLanguages } from '$lib/helpers/LanguageInputHelper';
	import { createEventDispatcher } from 'svelte';

	export let inputValue: string = '';
	export let possibleLanguages: string[] = [];

	let displayedSuggestions: string[] = [];
	let focusedIndex = -1; // Start with no focus (-1)

	// Helpers
	const stringHelper = new StringHelper();
	let dispatch = createEventDispatcher(); // Event dispatcher for selected suggestion

	// Exported function to clear suggestions shown
	export function clearSuggestions() {
		displayedSuggestions = [];
	}

	// Derive suggestions based on passed input
	$: showSuggestions(suggestLanguages(inputValue, possibleLanguages));

	/**
	 * Shows up to five suggestions and highlights the first one
	 *
	 * @param suggestions
	 */
	function showSuggestions(suggestions: string[]) {
		displayedSuggestions =
			suggestions.length > 5 ? [...suggestions.slice(0, 5), '...'] : suggestions;

		// A complete name (Tonga) must not change into a longer one (Tongan) with Enter
		const isCompleteName = isLanguage(inputValue, possibleLanguages);
		focusedIndex = displayedSuggestions.length > 0 && !isCompleteName ? 0 : -1;
	}

	/**
	 * Reacts to the selection of a suggestion, dispatching the appropriate event and clearing the suggestions list.
	 * @param suggestion
	 */
	function suggestionSelected(suggestion: string) {
		dispatch('suggestionSelectedEvent', suggestion.toLowerCase());
		clearSuggestions();
	}

	/**
	 * Handle keyboard navigation through suggestions
	 */
	function handleKeydown(event: KeyboardEvent) {
		if (displayedSuggestions.length === 0) return;
		
		switch (event.key) {
		  case 'ArrowDown':
			event.preventDefault();
			// Move focus down, but only through actual suggestions (not the "..." item)
			focusedIndex = Math.min(
			  focusedIndex + 1, 
			  displayedSuggestions.length - (displayedSuggestions[displayedSuggestions.length - 1] === '...' ? 2 : 1)
			);
			break;
			
		  case 'ArrowUp':
			event.preventDefault();
			// Move focus up (minimum is 0)
			focusedIndex = Math.max(focusedIndex - 1, 0);
			break;
			
		  case 'Tab':
			// Tab selects like Enter while typing. Shift+Tab, or no highlighted name: normal Tab
			if (event.shiftKey || !(event.target instanceof HTMLInputElement)) break;
			// falls through
		  case 'Enter':
			if (focusedIndex >= 0 && focusedIndex < displayedSuggestions.length) {
			  event.preventDefault(); // prevents default actions
			  suggestionSelected(displayedSuggestions[focusedIndex]);
			}
			break;
			
		  case 'Escape':
			event.preventDefault();
			clearSuggestions();
			break;
		}
	  }

	/**
	 * On mount of the component set-up the keyboard navigation
	 */
	onMount(() => {
		window.addEventListener('keydown', handleKeydown);

		return () => {
			window.removeEventListener('keydown', handleKeydown);
		};
	});
</script>

<!-- Read aloud by screen readers: the highlighted suggestion -->
<p class="sr-only" role="status">
	{#if displayedSuggestions[focusedIndex]}
		{stringHelper.capitalize(displayedSuggestions[focusedIndex])}, suggestion {focusedIndex + 1} of
		{Math.min(displayedSuggestions.length, 5)}, press Enter to add it
	{/if}
</p>

{#if displayedSuggestions.length > 0}
	<ul
		class="bg-white border border-gray-200 divide-y divide-gray-200 shadow-md rounded-bl-lg rounded-br-lg"
	>
		{#each displayedSuggestions as suggestion, index}
			{#if index < 5}
				<li>
					<button
						type="button"
						class="px-4 py-2 w-full text-left text-lg hover:bg-gray-100 {index === focusedIndex ? 'bg-gray-100 font-semibold' : ''}"
						on:click={() => suggestionSelected(suggestion.toLowerCase())}
						on:mouseover={() => focusedIndex = index}
						on:focus={() => focusedIndex = index}
					>
						{stringHelper.capitalize(suggestion)}
					</button>
				</li>
			{:else}
				<li class="px-4 py-2 text-gray-500 text-lg">. . .</li>
			{/if}
		{/each}
	</ul>
{/if}
