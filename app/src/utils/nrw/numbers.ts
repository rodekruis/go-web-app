import { formatNumber } from '@ifrc-go/ui/utils';

// Exposures below this are only shown as below it, as in IBF v1.
const approximateBound = 10;
// Above this value, exposures keep a second significant digit.
const twoSignificantDigitsFrom = 100;

// Rounds to one significant digit, or two above 100: 56 becomes 60 and 462 becomes 460.
export function roundNrwExposure(value: number): number {
    const significantDigits = value > twoSignificantDigitsFrom ? 2 : 1;
    return Number(value.toPrecision(significantDigits));
}

/**
 * The value an exposure is shown as, so exposures with the same label compare as equal:
 * 0 for the "< 10" exposures, or else the rounded exposure.
 */
export function getNrwApproximateExposure(value: number): number {
    return value < approximateBound ? 0 : roundNrwExposure(value);
}

/**
 * Formats the exposure of an exposed admin area as an approximate, as in IBF v1,
 * because exposure numbers are estimates. An exposed admin area of 0 exposure still
 * shows "< 10".
 * 4 becomes "< 10", 12 becomes "10", 56 becomes "60", 462 becomes "460",
 * 4200 becomes "4.2K" and 225305 becomes "230K".
 */
function formatNrwApproximateExposure(value: number, language?: string): string {
    if (value < approximateBound) {
        return `< ${approximateBound}`;
    }

    const roundedValue = roundNrwExposure(value);

    return formatNumber(roundedValue, { compact: true, maximumFractionDigits: 1, language })
        ?? String(roundedValue);
}

export default formatNrwApproximateExposure;
