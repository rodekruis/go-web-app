import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import {
    type CountryCodeIso3,
    NrwCountrySelectionState,
} from '../../types';

/**
 * Classifies requested countries using the NRW country catalog.
 *
 * Standalone mode reads one or more country codes from URL parameters; embedded mode reads the
 * country from the route. Supported URL countries are returned for event filtering.
 *
 * @param standalone Whether the page is running in standalone mode.
 * @param supportedCountries Countries supported by the NRW API, if available.
 * @param countriesPending Whether the NRW country catalog request is still pending.
 * @param urlCountries Parsed country codes from standalone URL parameters or the embedded route.
 * @param routingCountryPending Whether the embedded route country is still loading.
 * @param rawCountriesFromUrlParams Normalized raw standalone URL country tokens, including invalid
 * codes.
 * @returns Selection state and supported requested countries.
 */
export function getNrwCountrySelection(
    {
        standalone,
        supportedCountries,
        countriesPending,
        urlCountries,
        routingCountryPending = false,
        rawCountriesFromUrlParams,
    }: {
        standalone: boolean,
        supportedCountries: CountryCodeIso3[] | undefined,
        countriesPending: boolean,
        urlCountries: CountryCodeIso3[] | undefined,
        routingCountryPending?: boolean,
        rawCountriesFromUrlParams: string[],
    },
) {
    const supportedUrlCountries = isDefined(supportedCountries) && isDefined(urlCountries)
        ? urlCountries.filter((country) => supportedCountries.includes(country))
        : undefined;

    if (standalone) {
        if (countriesPending || isNotDefined(supportedCountries)) {
            return {
                state: NrwCountrySelectionState.Pending,
                supportedUrlCountries,
            };
        }

        const numRawCountriesFromUrl = rawCountriesFromUrlParams.length;

        if (numRawCountriesFromUrl === 0) {
            return {
                state: NrwCountrySelectionState.NoCountriesProvided,
                supportedUrlCountries,
            };
        }

        const hasUnsupportedCountry = rawCountriesFromUrlParams.some(
            (code) => !supportedCountries.includes(code as CountryCodeIso3),
        );
        const hasSupportedCountry = isDefined(supportedUrlCountries)
            && supportedUrlCountries.length > 0;

        let state: NrwCountrySelectionState;
        if (hasSupportedCountry && hasUnsupportedCountry) {
            state = NrwCountrySelectionState.PartiallySupportedCountriesProvided;
        } else if (hasSupportedCountry) {
            state = NrwCountrySelectionState.SupportedCountriesProvided;
        } else {
            state = NrwCountrySelectionState.NoSupportedCountriesProvided;
        }

        return {
            state,
            supportedUrlCountries,
        };
    }

    // Embedded
    if (countriesPending || isNotDefined(supportedCountries) || routingCountryPending) {
        return {
            state: NrwCountrySelectionState.Pending,
            supportedUrlCountries,
        };
    }

    const hasSupportedRoutingCountry = isDefined(supportedUrlCountries)
        && supportedUrlCountries.length > 0;

    return {
        state: hasSupportedRoutingCountry
            ? NrwCountrySelectionState.SupportedCountriesProvided
            : NrwCountrySelectionState.NoSupportedCountriesProvided,
        supportedUrlCountries,
    };
}

/**
 * Derives view and event-fetching decisions from country selection state.
 */
export function getCountrySelectionViewState(
    props: Parameters<typeof getNrwCountrySelection>[0],
) {
    const {
        state,
        supportedUrlCountries,
    } = getNrwCountrySelection(props);
    const {
        standalone,
        rawCountriesFromUrlParams,
    } = props;
    const hasUnsupportedCountrySelection = state
        === NrwCountrySelectionState.PartiallySupportedCountriesProvided
        || state === NrwCountrySelectionState.NoSupportedCountriesProvided;

    return {
        supportedUrlCountries,
        // 2 unsupported countries (and no supported) = notice
        showUnsupportedCountriesNotice: standalone
            && rawCountriesFromUrlParams.length > 1
            && hasUnsupportedCountrySelection,
        // 1 unsupported country (and no supported) = full page error.
        showUnsupportedCountriesFullpageError: hasUnsupportedCountrySelection
            && (!standalone || rawCountriesFromUrlParams.length === 1),
        skipEventFetching: state === NrwCountrySelectionState.Pending
            || state === NrwCountrySelectionState.NoSupportedCountriesProvided,
        countrySelectionPending: state === NrwCountrySelectionState.Pending,
    };
}
