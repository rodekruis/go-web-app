import { useMemo } from 'react';

import { type NrwCountriesContextProps } from '../contexts/NrwCountriesContext';
import { type CountryCodeIso3 } from '../types';
import { useNrwRequest } from '../utils/restRequest';

function useNrwCountries(): NrwCountriesContextProps {
    const { response: countries, pending } = useNrwRequest({
        url: '/countries',
    });

    return useMemo(
        () => ({
            countries,
            supportedCountries: countries?.map(
                (country) => country.countryCodeIso3 as CountryCodeIso3,
            ),
            pending,
        }),
        [countries, pending],
    );
}

export default useNrwCountries;
