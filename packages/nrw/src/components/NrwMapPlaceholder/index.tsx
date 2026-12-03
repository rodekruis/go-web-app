import {
    Container,
    ListView,
    TextOutput,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';

import { type NrwEvent } from '../../types';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface Props {
    apiEndpoint: string;
    withMapboxAccessToken: boolean;
    countries: string[];
    selectedEvent: NrwEvent | undefined;
}

// FIXME: placeholder for the Mapbox map
function NrwMapPlaceholder(props: Props) {
    const {
        apiEndpoint,
        withMapboxAccessToken,
        countries,
        selectedEvent,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <Container
            className={styles.nrwMapPlaceholder}
            heading={strings.nrwMapPlaceholderHeading}
            headerDescription={strings.nrwMapPlaceholderDescription}
            withHeaderBorder
        >
            <ListView layout="block">
                <TextOutput
                    label={strings.nrwMapPlaceholderCountriesLabel}
                    value={countries.length > 0
                        ? countries.join(', ')
                        : strings.nrwMapPlaceholderAllCountries}
                    strongLabel
                />
                <TextOutput
                    label={strings.nrwMapPlaceholderSelectedEventLabel}
                    value={selectedEvent?.name ?? strings.nrwMapPlaceholderNoEvent}
                    strongLabel
                />
                <TextOutput
                    label={strings.nrwMapPlaceholderApiLabel}
                    value={apiEndpoint}
                    strongLabel
                />
                <TextOutput
                    label={strings.nrwMapPlaceholderMapboxLabel}
                    value={withMapboxAccessToken
                        ? strings.nrwMapPlaceholderConfigured
                        : strings.nrwMapPlaceholderMissing}
                    strongLabel
                />
            </ListView>
        </Container>
    );
}

export default NrwMapPlaceholder;
