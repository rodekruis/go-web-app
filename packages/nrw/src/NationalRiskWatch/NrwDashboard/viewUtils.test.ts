import {
    describe,
    expect,
    test,
} from 'vitest';

import {
    type CountryCodeIso3,
    NrwCountrySelectionState,
} from '../../types';
import {
    getCountrySelectionViewState,
    getNrwCountrySelection,
} from './viewUtils';

type CountrySelectionViewStateParams = Parameters<typeof getCountrySelectionViewState>[0];

const supportedCountries = ['MWI', 'KEN'] as CountryCodeIso3[];

type CountrySelectionParams = Parameters<typeof getNrwCountrySelection>[0];

function getSelection(overrides: Partial<CountrySelectionParams> = {}) {
    return getNrwCountrySelection({
        standalone: true,
        supportedCountries,
        countriesPending: false,
        urlCountries: [],
        rawCountriesFromUrlParams: [],
        ...overrides,
    });
}

describe('getNrwCountrySelection', () => {
    describe('standalone mode', () => {
        test('returns pending until supported countries load', () => {
            expect(getSelection({ supportedCountries: undefined, countriesPending: true }).state)
                .toBe(NrwCountrySelectionState.Pending);
        });

        test('returns no-countries-provided when URL has no country tokens', () => {
            expect(getSelection().state).toBe(NrwCountrySelectionState.NoCountriesProvided);
        });

        test('returns supported when all requested countries are supported', () => {
            expect(getSelection({
                urlCountries: ['MWI', 'KEN'] as CountryCodeIso3[],
                rawCountriesFromUrlParams: ['MWI', 'KEN'],
            }).state).toBe(NrwCountrySelectionState.SupportedCountriesProvided);
        });

        test('returns partially-supported when requested countries have mixed support', () => {
            const selection = getSelection({
                urlCountries: ['MWI', 'XXX'] as CountryCodeIso3[],
                rawCountriesFromUrlParams: ['MWI', 'XXX'],
            });

            expect(selection.state).toBe(
                NrwCountrySelectionState.PartiallySupportedCountriesProvided,
            );
            expect(selection.supportedUrlCountries).toEqual(['MWI']);
        });

        test('returns no-supported-countries for valid but unsupported country codes', () => {
            expect(getSelection({
                urlCountries: ['XXX', 'YYY'] as CountryCodeIso3[],
                rawCountriesFromUrlParams: ['XXX', 'YYY'],
            }).state).toBe(NrwCountrySelectionState.NoSupportedCountriesProvided);
        });

        test('returns no-supported-countries when country tokens fail ISO code parsing', () => {
            expect(getSelection({
                urlCountries: [],
                rawCountriesFromUrlParams: ['not-a-country'],
            }).state).toBe(NrwCountrySelectionState.NoSupportedCountriesProvided);
        });
    });

    describe('embedded mode', () => {
        test('returns pending until supported countries load', () => {
            expect(getSelection({
                standalone: false,
                supportedCountries: undefined,
                countriesPending: true,
                urlCountries: undefined,
            }).state).toBe(NrwCountrySelectionState.Pending);
        });

        test('returns pending while routing country is loading', () => {
            expect(getSelection({
                standalone: false,
                routingCountryPending: true,
                urlCountries: undefined,
            }).state).toBe(NrwCountrySelectionState.Pending);
        });

        test('returns supported for a supported routing country', () => {
            expect(getSelection({
                standalone: false,
                urlCountries: ['MWI' as CountryCodeIso3],
            }).state).toBe(NrwCountrySelectionState.SupportedCountriesProvided);
        });

        test('returns no-supported-countries for an unsupported routing country', () => {
            expect(getSelection({
                standalone: false,
                urlCountries: ['XXX' as CountryCodeIso3],
            }).state).toBe(NrwCountrySelectionState.NoSupportedCountriesProvided);
        });

        test('returns no-supported-countries when routing country is unavailable after loading', () => {
            expect(getSelection({
                standalone: false,
                urlCountries: undefined,
            }).state).toBe(NrwCountrySelectionState.NoSupportedCountriesProvided);
        });
    });
});

function getViewState(overrides: Partial<CountrySelectionViewStateParams> = {}) {
    return getCountrySelectionViewState({
        standalone: true,
        supportedCountries,
        countriesPending: false,
        urlCountries: [],
        rawCountriesFromUrlParams: [],
        ...overrides,
    });
}

describe('getCountrySelectionViewState', () => {
    describe('standalone mode', () => {
        test('fetches all events and shows no unsupported-country message when no countries provided', () => {
            // Arrange
            const params = {
                rawCountriesFromUrlParams: [],
                urlCountries: [],
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: [],
                showUnsupportedCountriesNotice: false,
                showUnsupportedCountriesFullpageError: false,
                skipEventFetching: false,
                countrySelectionPending: false,
            });
        });

        test('fetches events for supported countries without showing an error', () => {
            // Arrange
            const params = {
                urlCountries: ['MWI', 'KEN'] as CountryCodeIso3[],
                rawCountriesFromUrlParams: ['MWI', 'KEN'],
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: ['MWI', 'KEN'],
                showUnsupportedCountriesNotice: false,
                showUnsupportedCountriesFullpageError: false,
                skipEventFetching: false,
                countrySelectionPending: false,
            });
        });

        test('fetches supported countries and shows notice for a mixed selection', () => {
            // Arrange
            const params = {
                urlCountries: ['MWI', 'XXX'] as CountryCodeIso3[],
                rawCountriesFromUrlParams: ['MWI', 'XXX'],
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: ['MWI'],
                showUnsupportedCountriesNotice: true,
                showUnsupportedCountriesFullpageError: false,
                skipEventFetching: false,
                countrySelectionPending: false,
            });
        });

        test('skips fetching and shows full-page error for one unsupported country', () => {
            // Arrange
            const params = {
                urlCountries: [],
                rawCountriesFromUrlParams: ['XXX'],
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: [],
                showUnsupportedCountriesNotice: false,
                showUnsupportedCountriesFullpageError: true,
                skipEventFetching: true,
                countrySelectionPending: false,
            });
        });

        test('skips fetching and shows notice for multiple unsupported countries', () => {
            // Arrange
            const params = {
                urlCountries: [],
                rawCountriesFromUrlParams: ['XXX', 'YYY'],
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: [],
                showUnsupportedCountriesNotice: true,
                showUnsupportedCountriesFullpageError: false,
                skipEventFetching: true,
                countrySelectionPending: false,
            });
        });

        test('skips fetching and stays pending until supported countries load', () => {
            // Arrange
            const params = {
                supportedCountries: undefined,
                countriesPending: true,
                urlCountries: [],
                rawCountriesFromUrlParams: ['XXX'],
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: undefined,
                showUnsupportedCountriesNotice: false,
                showUnsupportedCountriesFullpageError: false,
                skipEventFetching: true,
                countrySelectionPending: true,
            });
        });
    });

    describe('embedded mode', () => {
        test('fetches events for a supported route country', () => {
            // Arrange
            const params = {
                standalone: false,
                urlCountries: ['MWI'] as CountryCodeIso3[],
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: ['MWI'],
                showUnsupportedCountriesNotice: false,
                showUnsupportedCountriesFullpageError: false,
                skipEventFetching: false,
                countrySelectionPending: false,
            });
        });

        test('skips fetching and shows full-page error for an unsupported route country', () => {
            // Arrange
            const params = {
                standalone: false,
                urlCountries: ['XXX'] as CountryCodeIso3[],
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: [],
                showUnsupportedCountriesNotice: false,
                showUnsupportedCountriesFullpageError: true,
                skipEventFetching: true,
                countrySelectionPending: false,
            });
        });

        test('skips fetching and stays pending while route country loads', () => {
            // Arrange
            const params = {
                standalone: false,
                routingCountryPending: true,
                urlCountries: undefined,
            };

            // Act
            const result = getViewState(params);

            // Assert
            expect(result).toEqual({
                supportedUrlCountries: undefined,
                showUnsupportedCountriesNotice: false,
                showUnsupportedCountriesFullpageError: false,
                skipEventFetching: true,
                countrySelectionPending: true,
            });
        });
    });
});
