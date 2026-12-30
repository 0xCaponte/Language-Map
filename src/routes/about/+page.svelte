<script lang="ts">
	import { AccordionItem, Accordion } from 'flowbite-svelte';

	// Change this date with each update of the language data
	const dataUpdated = '30 December 2026';

	const sources = [
		{ label: 'Population', links: [['United Nations (2026)', 'https://population.un.org/wpp/']] },
		{ label: 'General country data', links: [['restcountries.com', 'https://restcountries.com']] },
		{ label: 'Flags', links: [['Noto-Emoji', 'https://github.com/googlefonts/noto-emoji']] },
		{
			label: 'Language institutions',
			links: [
				['Instituto Cervantes', 'https://cvc.cervantes.es/lengua/anuario/'],
				['OIF', 'https://www.francophonie.org'],
				['OEI', 'https://oei.int']
			]
		},
		{
			label: 'Censuses and statistics offices. Ex',
			links: [
				['Finland', 'https://stat.fi'],
				['Latvia', 'https://stat.gov.lv']
			]
		},
		{
			label: 'Surveys',
			links: [
				['Eurobarometer', 'https://europa.eu/eurobarometer/surveys/detail/2979'],
				['Afrobarometer', 'https://www.afrobarometer.org']
			]
		},
		{
			label: 'Reference works',
			links: [
				['CIA World Factbook (saved copy)', 'https://github.com/factbook/factbook.json'],
				['Ethnologue', 'https://www.ethnologue.com'],
				['Université Laval', 'https://axl.cefan.ulaval.ca'],
				['Cultural Atlas', 'https://culturalatlas.sbs.com.au'],
				['World Atlas', 'https://www.worldatlas.com'],
				['Statista', 'https://www.statista.com'],
				['Translators Without Borders', 'https://translatorswithoutborders.org']
			]
		},
		{
			label: 'Wikipedia pages. Ex',
			links: [
				['South Africa', 'https://en.wikipedia.org/wiki/Languages_of_South_Africa'],
				['Spanish', 'https://en.wikipedia.org/wiki/Spanish_language']
			]
		}
	];
</script>

<div class="px-4">
	<!-- About -->
	<div class="py-5">
		<h2 class="text-xl font-bold">About</h2>

		<div class="p-5">
			<p>
				I am passionate about learning languages and I believe that the more languages you speak,
				the wider your world becomes, the more you can experience and learn. That is why I always
				asked myself things like:
			</p>
			<br />
			<ul class="list-[circle] px-10">
				<li>In which countries could I communicate with ease?</li>
				<li>How many people could I interact with?</li>
			</ul>
			<br />
			<p>
				The Language Map is my way of answering these questions by visualizing your linguistic reach
				and putting it into perspective.
			</p>
		</div>
	</div>

	<!-- FAQs -->
	<div class="py-5">
		<h2 class="text-xl font-bold">FAQs</h2>

		<Accordion class="p-5">
			<AccordionItem>
				<span slot="header">General Considerations</span>

				<div>
					<p>
						The Language Map is not aimed to be ultra-precise, but rather a simple and entertaining
						reference. As such, the numbers presented are estimates based on the latest official
						sources available, such as censuses and national statistics offices, or on other reliable
						sources when there is no official number.
					</p>

					<br />
					<p>Additional considerations include:</p>
					<br />
					<ul class="list-[circle] px-10">
						<li>
							The languages of a country are primarily the official ones. However, in some cases
							they also include widely spoken, de facto languages, and lingua francas used by a
							significant part of the population. This also includes non-official languages spoken by
							most of the population (around 70% or more), such as English in the Netherlands.
						</li>

						<li>
							In certain cases, it was not possible to determine a clear percentage of speakers, and
							values had to be determined by combining and interpreting multiple sources, or based
							on rough estimates.
						</li>

						<li>
							The sources are from different years and count speakers in different ways. Some include
							everyone able to hold a conversation, while others only include those who speak the
							language at home or can read it. Therefore, the numbers are a best effort and their
							accuracy cannot be guaranteed.
						</li>

						<li>
							Languages spoken by less than 1% of the population are generally left out, unless they
							are official or sign languages.
						</li>
					</ul>

					<br />
					<p>Last update of the language data: {dataUpdated}.</p>
				</div>
			</AccordionItem>
			<AccordionItem>
				<span slot="header">How are multilingual people counted?</span>

				<div>
					<p>
						To avoid counting the same person multiple times, once for each language that they speak
						and that you selected, we try to calculate the overlap between the languages by
						using the number of people who do not speak them.
					</p>
					<br />
					<p>
						For example, if 75% of a country speak German and 70% speak French, out of 100 people:
					</p>
					<br />
					<ul class="list-[circle] px-10">
						<li>25 do not speak German (100 − 75).</li>
						<li>30 do not speak French (100 − 70).</li>
						<li>About 8 speak neither (30% of 25).</li>
						<li>You can talk to about 92 (100 − 8).</li>
					</ul>
				</div>
			</AccordionItem>
			<AccordionItem>
				<span slot="header">Statistics Data Sources</span>

				<ul class="list-[circle] px-10">
					{#each sources as { label, links }}
						<li>
							{label}:
							{#each links as [name, url], i}{i > 0 ? ', ' : ''}<a
									class="font-semibold text-sky-500"
									href={url}
									target="_blank">{name}</a
								>{/each}
						</li>
					{/each}
				</ul>
			</AccordionItem>
			<AccordionItem>
				<span slot="header">Map Data Sources</span>
				<p class="mb-2 text-gray-500 dark:text-gray-400">
					Language Map sources its map data from the <a
						class="font-semibold text-sky-500"
						href="https://www.npmjs.com/package/world-atlas"
						target="_blank">World Atlas TopoJSON</a
					>
					and renders it according to the list of
					<a
						class="font-semibold text-sky-500"
						href="https://www.un.org/en/about-us/member-states"
						target="_blank">UN Member States</a
					>.
				</p>
			</AccordionItem>
			<AccordionItem>
				<span slot="header">Are all sign languages the same?</span>
				<p>
					No, each country generally has its own sign language, and some regions even have multiple.
					However, for the sake of simplification, we grouped them together. Also, this is not a
					complete list, as there are many unique sign languages worldwide.
				</p>
			</AccordionItem>
		</Accordion>
	</div>

	<!-- Supporters  -->
	<div class="py-5">
		<h2 class="text-xl font-bold">Supporters</h2>

		<div class="p-5">
			<p>
				Here are some people that supported this small project with feedback, tests, ideas, or
				tools. Thank you.
			</p>
			<br />
			<ul class="list-[circle] px-10">
				<li>
					<a class="font-semibold text-sky-500" href="https://schroedermelanie.com" target="_blank"
						>Melanie Schroeder</a
					>
				</li>
				<li>
					<a class="font-semibold text-sky-500" href="https://github.com/alejodiazg" target="_blank"
						>Alejandro Diaz</a
					>
				</li>
				<li>
					<a
						class="font-semibold text-sky-500"
						href="https://www.patreon.com/amatos"
						target="_blank">Alejandro Matos</a
					>
				</li>
			</ul>
			<br />
		</div>
	</div>
</div>

<style>
</style>
