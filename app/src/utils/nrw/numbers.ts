import { formatNumber } from '@ifrc-go/ui/utils';

// Small exposures are only shown as below these bounds, as in IBF v1.
const smallestApproximateBound = 10;
const smallApproximateBound = 20;
// Above this value, exposures keep a second significant digit.
const twoSignificantDigitsFrom = 100;

/**
 * Formats the exposure of an exposed admin area as an approximate, as in IBF v1,
 * because exposure numbers are estimates. An exposed admin area of 0 exposure still
 * shows "< 10".
 * 4 becomes "< 10", 12 becomes "< 20", 56 becomes "60", 462 becomes "460",
 * 4200 becomes "4.2K" and 225305 becomes "230K".
 */
function formatNrwApproximateExposure(value: number, language?: string): string {
    if (value <= smallestApproximateBound) {
        return `< ${smallestApproximateBound}`;
    }
    if (value < smallApproximateBound) {
        return `< ${smallApproximateBound}`;
    }

    const significantDigits = value > twoSignificantDigitsFrom ? 2 : 1;
    const roundedValue = Number(value.toPrecision(significantDigits));

    return formatNumber(roundedValue, { compact: true, maximumFractionDigits: 1, language })
        ?? String(roundedValue);
}

export default formatNrwApproximateExposure;
