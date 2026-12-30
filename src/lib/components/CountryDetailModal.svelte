<script lang="ts">
        import { onDestroy, tick } from 'svelte';
        import { Modal } from 'flowbite-svelte';
        import { fitToZoom } from '$lib/helpers/ZoomHelper';
        import { languageColors, selectedCountry, selectedLanguages } from '$lib/store';
        import { getShareOfSpeakers } from '$lib/helpers/CountryDataHelper';
        import type Country from '$lib/model/country';
        import {
                formatLanguagePercentage,
                formatPopulation,
                formatSpeakers,
                getUnBadgeLabel
        } from '$lib/helpers/CountryModalHelper';
        import CountryLookupHelper from '$lib/helpers/CountryLookupHelper';

        let open = false;
        let country: Country | null = null;

        $: country = $selectedCountry;
        $: open = Boolean(country);

        // Selected languages, and how many people here speak at least one of them
        $: selectedNames = $selectedLanguages.map(({ name }) => name.toLowerCase());
        $: shareOfSpeakers = country ? getShareOfSpeakers(country, selectedNames) : 0;

        /**
         * Finds the color of a language, if the user selected it
         *
         * @param languageName
         * @param colors colors of the selected languages
         * @returns the color, or undefined
         */
        function getColor(languageName: string, colors: Map<string, string>): string | undefined {
                const selected = $selectedLanguages.find(
                        ({ name }) => name.toLowerCase() === languageName.toLowerCase()
                );
                return selected && colors.get(selected.name);
        }

        let lastActiveElement: HTMLElement | SVGElement | null = null; // A country is an SVGElement

        $: displayFlag = country ? CountryLookupHelper.toFlagEmoji(country.flag, country.cca2) : '';
        $: formattedPopulation = country ? formatPopulation(country.population) : '';
        $: unBadgeLabel = country ? getUnBadgeLabel(Boolean(country.unMember)) : '';

        function handleClose() {
                selectedCountry.set(null);
        }

        $: if (!open && country) {
                selectedCountry.set(null);
        }

        $: if (open) {
                if (!lastActiveElement && typeof document !== 'undefined') {
                        const activeElement = document.activeElement;

                        if (activeElement instanceof HTMLElement || activeElement instanceof SVGElement) {
                                lastActiveElement = activeElement;
                        }
                }
        } else if (lastActiveElement) {
                lastActiveElement.focus();
                lastActiveElement = null;
        }

        // On a page zoomed with two fingers, show the window at its normal size
        let content: HTMLElement;
        let stopFitting = () => {};
        $: fitWindow(open);
        onDestroy(() => stopFitting());

        /**
         * Fits the window to the zoom of the page when it opens, and stops when it closes
         *
         * @param isOpen
         */
        async function fitWindow(isOpen: boolean) {
                stopFitting();
                stopFitting = () => {};
                if (!isOpen || typeof window === 'undefined') return;

                await tick(); // The window is in the page only after this
                const dialog = content?.closest<HTMLElement>('[role="dialog"]');
                if (open && dialog) stopFitting = fitToZoom(dialog);
        }

        $: modalHeading = country ? `${country.commonName} details` : 'Country details';
</script>

<Modal
        bind:open
        title=""
        size="sm"
        on:close={handleClose}
        outsideclose
        aria-labelledby="country-modal-title"
        placement="center"
>
        <svelte:fragment slot="header">
                <h2 id="country-modal-title" class="sr-only">{modalHeading}</h2>
        </svelte:fragment>
        {#if country}
                <div bind:this={content} class="space-y-8 text-gray-700 mt-4 sm:mt-6" aria-live="polite">
                        <section class="space-y-4 text-center" aria-label="Country identity">
                                {#if displayFlag}
                                        <span
                                                class="emoji-flag text-3xl sm:text-4xl leading-none block"
                                                style="font-family: 'FlagEmoji';"
                                                aria-hidden="true"
                                        >
                                                {displayFlag}
                                        </span>
                                {/if}
                                <h3 class="text-3xl sm:text-4xl font-semibold text-gray-900 break-words">
                                        {country.commonName}
                                </h3>
                        </section>

                        <section class="space-y-3 text-sm sm:text-base" aria-label="Country overview">
                                <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
                                        <p class="flex items-baseline gap-2 text-gray-700">
                                                <span aria-hidden="true" class="text-lg leading-none">👥</span>
                                                <span class="font-medium text-gray-900">Population:</span>
                                                <span class="font-semibold text-gray-900">{formattedPopulation}</span>
                                        </p>
                                        <div class="ml-auto flex flex-wrap items-center justify-end gap-3 text-right"> 
                                                <span
                                                        class="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700"
                                                        role="status"
                                                        aria-label={unBadgeLabel}
                                                >
                                                        {unBadgeLabel}
                                                </span>
                                        </div>
                                </div>
                        </section>

                        <!-- Can I talk here? Only if the user selected languages -->
                        {#if selectedNames.length > 0}
                                <p class="rounded-lg bg-sky-50 px-4 py-3 text-center text-sm sm:text-base text-gray-900">
                                        {#if shareOfSpeakers > 0}
                                                💬 You can talk to about
                                                <span class="font-semibold">
                                                        {formatLanguagePercentage(
                                                                shareOfSpeakers >= 0.01
                                                                        ? Math.round(shareOfSpeakers * 100) / 100
                                                                        : shareOfSpeakers
                                                        )}%
                                                </span> of the people here
                                        {:else}
                                                Your languages are not among the main languages here
                                        {/if}
                                </p>
                        {/if}

                        <section class="space-y-4" aria-label="Languages spoken">
                                <h4 class="flex items-center gap-2 text-base font-semibold text-gray-900">
                                        <span aria-hidden="true">🗣️</span>
                                        Languages spoken
                                </h4>
                                {#if country.languages.length === 0}
                                        <p class="text-sm text-gray-600">No language data available.</p>
                                {:else}
                                        <ul class="space-y-4">
                                                {#each country.languages as language (language.language)}
                                                        {@const color = getColor(language.language, $languageColors)}
                                                        <li
                                                                class="border-b border-gray-200 pb-4 last:border-none text-sm sm:text-base"
                                                        >
                                                                <div
                                                                        class="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                                                                >
                                                                        <span class="font-medium text-gray-900">
                                                                                <!-- Mark the languages that the user speaks -->
                                                                                {#if color}
                                                                                        <span
                                                                                                class="inline-block h-2.5 w-2.5 rounded-full mr-1"
                                                                                                style="background-color: {color};"
                                                                                                role="img"
                                                                                                aria-label="You speak"
                                                                                        ></span>
                                                                                {/if}
                                                                                {language.language}:
                                                                        </span>
                                                                        <span class="pl-5 sm:pl-0 sm:text-right text-gray-700">
                                                                                {formatSpeakers(language.percentage, country.population)}
                                                                                <span class="text-gray-500">
                                                                                        ({formatLanguagePercentage(language.percentage)}%)
                                                                                </span>
                                                                        </span>
                                                                </div>
                                                        </li>
                                                {/each}
                                        </ul>
                                {/if}
                        </section>
                </div>
        {/if}
</Modal>
