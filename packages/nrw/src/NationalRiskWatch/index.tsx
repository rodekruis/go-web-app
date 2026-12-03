import {
    ListView,
    PageContainer,
} from '@ifrc-go/ui';
import { isDefined } from '@togglecorp/fujs';

import NrwEventsPlaceholder from '../components/NrwEventsPlaceholder';
import NrwHeader from '../components/NrwHeader';
import NrwMapPlaceholder from '../components/NrwMapPlaceholder';
import {
    type NrwEvent,
    type NrwNavigation,
} from '../types';
import {
    parseCountries,
    parseEventId,
} from './utils';

import styles from './styles.module.css';

// FIXME: placeholder data until the NRW API is wired in
const placeholderEvents: NrwEvent[] = [
    { id: 1, name: 'Flood forecast, Southern Region' },
    { id: 2, name: 'Flood forecast, Central Region' },
    { id: 3, name: 'Flood forecast, Northern Region' },
];

export type NrwVariant = 'page' | 'section';

export interface Props {
    // Base URL of the NRW API, with protocol.
    apiEndpoint: string;
    mapboxAccessToken: string;
    // The URL state the risk watch keeps its view in: react-router in the GO
    // app, the History API when standalone.
    navigation: NrwNavigation;
    // ISO 3166-1 alpha-3 codes. Without them, the `countries` search parameter decides.
    countries?: string[];
    // `page` fills its container below its own header; `section` sits inside a host page.
    variant?: NrwVariant;
}

function NationalRiskWatch(props: Props) {
    const {
        apiEndpoint,
        mapboxAccessToken,
        navigation,
        countries: countriesFromHost,
        variant = 'section',
    } = props;

    const { search, navigate } = navigation;
    const searchParams = new URLSearchParams(search);
    const selectedEventId = parseEventId(searchParams.get('event'));
    const countries = countriesFromHost ?? parseCountries(searchParams.get('countries'));
    const selectedEvent = placeholderEvents.find((event) => event.id === selectedEventId);

    // Selecting an event adds a history entry, so the back button undoes it.
    const handleEventSelect = (eventId: number | undefined) => {
        const newSearchParams = new URLSearchParams(search);
        if (isDefined(eventId)) {
            newSearchParams.set('event', String(eventId));
        } else {
            newSearchParams.delete('event');
        }
        navigate(`?${newSearchParams}`, { replace: false });
    };

    const dashboard = (
        <ListView
            className={styles.dashboard}
            layout="grid"
            withSidebar
            sidebarSize="lg"
        >
            <NrwMapPlaceholder
                apiEndpoint={apiEndpoint}
                withMapboxAccessToken={mapboxAccessToken.length > 0}
                countries={countries}
                selectedEvent={selectedEvent}
            />
            <NrwEventsPlaceholder
                events={placeholderEvents}
                selectedEventId={selectedEventId}
                onEventSelect={handleEventSelect}
            />
        </ListView>
    );

    if (variant === 'section') {
        return dashboard;
    }

    return (
        <div className={styles.page}>
            <NrwHeader />
            <PageContainer
                className={styles.mainSectionContainer}
                contentClassName={styles.mainSection}
                contentAs="main"
            >
                {dashboard}
            </PageContainer>
        </div>
    );
}

export default NationalRiskWatch;
