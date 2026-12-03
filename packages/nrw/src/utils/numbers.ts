import { formatNumber } from '@ifrc-go/ui/utils';

const approximateBound = 10;
const twoSignificantDigitsFrom = 100;
const threeSignificantDigitsFrom = 10_000;
// Enough for three significant digits in compact notation, as in "1.23M".
const maximumFractionDigits = 2;

function getSignificantDigits(value: number): number {
    if (value >= threeSignificantDigitsFrom) {
        return 3;
    }
    return value > twoSignificantDigitsFrom ? 2 : 1;
}

export function roundNrwExposure(value: number): number {
    return Number(value.toPrecision(getSignificantDigits(value)));
}

// Exposures with the same label compare as equal, with 0 for "< 10".
export function getNrwApproximateExposure(value: number): number {
    return value < approximateBound ? 0 : roundNrwExposure(value);
}

function formatNrwApproximateExposure(value: number, language?: string): string {
    if (value < approximateBound) {
        return `< ${approximateBound}`;
    }

    const roundedValue = roundNrwExposure(value);

    return formatNumber(roundedValue, { compact: true, maximumFractionDigits, language })
        ?? String(roundedValue);
}

export default formatNrwApproximateExposure;
