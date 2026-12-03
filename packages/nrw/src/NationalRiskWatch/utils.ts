import { isDefined } from '@togglecorp/fujs';

export function parseEventId(value: string | null) {
    const eventId = Number(value);
    return Number.isInteger(eventId) && eventId > 0 ? eventId : undefined;
}

// Comma-separated ISO 3166-1 alpha-3 codes; invalid codes are dropped.
export function parseCountries(value: string | null) {
    return (value ?? '')
        .split(',')
        .map((code) => code.trim().toUpperCase())
        .filter((code) => /^[A-Z]{3}$/.test(code))
        .filter(isDefined);
}
