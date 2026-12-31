import {
    useCallback,
    useContext,
} from 'react';
import {
    type NavigationType,
    useLocation,
    useNavigate,
    useNavigationType,
    useParams,
} from 'react-router-dom';
import {
    NationalRiskWatch,
    type NrwNavigation,
    type NrwNavigationType,
} from '@ifrc-go/nrw';
import { Container } from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import {
    mbtoken,
    nrwApi,
} from '#config';
import DomainContext from '#contexts/domain';
import useCountry from '#hooks/domain/useCountry';

import i18n from './i18n.json';

const nrwNavigationTypes: Record<NavigationType, NrwNavigationType> = {
    POP: 'pop',
    PUSH: 'push',
    REPLACE: 'replace',
};

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    const { countryId } = useParams<{ countryId: string }>();
    const country = useCountry({ id: Number(countryId) });
    const { countries } = useContext(DomainContext);
    const countriesPending = isNotDefined(countries);

    const location = useLocation();
    const navigationType = useNavigationType();
    const navigate = useNavigate();

    // The risk watch keeps its view in the search parameters of this route.
    const handleNavigate = useCallback<NrwNavigation['navigate']>(
        (search, options) => {
            navigate(search, options);
        },
        [navigate],
    );

    const navigation: NrwNavigation = {
        search: location.search,
        type: nrwNavigationTypes[navigationType],
        navigate: handleNavigate,
    };

    return (
        <Container
            heading={strings.nationalRiskWatchHeading}
            pending={countriesPending}
        >
            {!countriesPending && (
                <NationalRiskWatch
                    apiEndpoint={nrwApi ?? ''}
                    mapboxAccessToken={mbtoken}
                    navigation={navigation}
                    // Without a valid country the risk watch shows its invalid country message.
                    countries={isDefined(country) ? [country.iso3] : []}
                />
            )}
        </Container>
    );
}

Component.displayName = 'CountryProfileNationalRiskWatch';
