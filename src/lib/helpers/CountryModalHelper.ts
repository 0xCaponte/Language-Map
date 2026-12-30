import { StringHelper } from '$lib/helpers/StringHelper';

const defaultStringHelper = new StringHelper();

const browserLocale = (): string => (typeof navigator !== 'undefined' ? navigator.language : 'en-US');

export function formatPopulation(population: number, helper: StringHelper = defaultStringHelper): string {
        return helper.formatNumber(population);
}

export function formatSpeakers(
        percentage: number,
        population: number,
        helper: StringHelper = defaultStringHelper
): string {
        const speakers = percentage * population;
        return helper.formatNumber(speakers);
}

export function formatLanguagePercentage(percentage: number, locale: string = browserLocale()): string {
        const rounded = Math.round(percentage * 1000) / 10;
        // Too small for one decimal: show "<0.1" and not "0"
        const isTiny = percentage > 0 && rounded === 0;
        const value = isTiny ? 0.1 : rounded;
        const hasDecimal = !Number.isInteger(value);

        const formatted = new Intl.NumberFormat(locale, {
                maximumFractionDigits: 1,
                minimumFractionDigits: hasDecimal ? 1 : 0
        }).format(value);

        return isTiny ? `<${formatted}` : formatted;
}

export function getUnBadgeLabel(isMember: boolean): string {
        return isMember ? 'UN Member' : 'Non-UN Member';
}
