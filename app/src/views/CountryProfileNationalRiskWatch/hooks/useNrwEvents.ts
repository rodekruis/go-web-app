import {
    useCallback,
    useMemo,
    useState,
} from 'react';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import { useNrwRequest } from '#utils/restRequest';

import { type NrwEventsContextProps } from '../contexts/NrwEventsContext';
import {
    type CountryCodeIso3,
    type NrwEvent,
    type NrwEventSelectHandler,
} from '../types';

function useNrwEvents(props: {
    countries: CountryCodeIso3[] | undefined;
    skipEventFetching: boolean;
    countrySelectionPending: boolean;
    selectedEventId: NrwEvent['eventId'] | undefined;
    onSelectedEventIdChange: NrwEventSelectHandler;
    active?: boolean;
}): NrwEventsContextProps {
    const {
        countries,
        skipEventFetching,
        countrySelectionPending,
        selectedEventId,
        onSelectedEventIdChange,
        active = true,
    } = props;

    const { response: events, pending, error } = useNrwRequest({
        skip: skipEventFetching,
        url: '/events',
        apiType: 'nrw',
        query: {
            active,
            countryCodesIso3: countries?.length ? countries.join(',') : undefined,
        },
    });

    const eventsPending = pending || countrySelectionPending;

    const selectedEvent = events?.find((event) => event.eventId === selectedEventId);

    const eventNotFound = !eventsPending && isDefined(events) // Only show on successful load.
        && isDefined(selectedEventId) // When an event is selected
        && isNotDefined(selectedEvent); // ..but it cannot be found.

    const [hoveredEventId, setHoveredEventId] = useState<NrwEvent['eventId'] | undefined>();

    const handleEventChange = useCallback(
        (eventId: NrwEvent['eventId'] | undefined) => {
            if (isNotDefined(eventId)) {
                onSelectedEventIdChange(undefined, undefined);
                return;
            }

            const event = events?.find((candidate) => candidate.eventId === eventId);
            onSelectedEventIdChange(eventId, event?.hazardType);
        },
        [events, onSelectedEventIdChange],
    );

    return useMemo(
        () => ({
            events,
            pending: eventsPending,
            errored: isDefined(error),
            selectedEvent,
            eventNotFound,
            hoveredEventId,
            onEventSelect: handleEventChange,
            onEventHoverChange: setHoveredEventId,
        }),
        [
            events,
            eventsPending,
            error,
            selectedEvent,
            eventNotFound,
            hoveredEventId,
            handleEventChange,
            setHoveredEventId,
        ],
    );
}

export default useNrwEvents;
