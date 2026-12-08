import {
    fireEvent,
    render,
    screen,
} from '@testing-library/react';
import {
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import TestProviders from '#utils/testing/TestProviders';
import NrwEventsContext, { type NrwEventsContextProps } from '#views/CountryProfileNationalRiskWatch/contexts/NrwEventsContext';
import { type NrwEvent } from '#views/CountryProfileNationalRiskWatch/types';

import NrwEvents from './index';

const events = [
    {
        eventId: 1,
        eventLabel: 'Tendaho',
        hazardType: 'floods',
        alertClass: 'high',
        eventStatus: 'ongoing',
        forecastSources: [],
        exposedAdminAreas: [],
        hazardTypeDetails: {},
    },
    {
        eventId: 2,
        eventLabel: 'Adaitu',
        hazardType: 'floods',
        alertClass: 'medium',
        eventStatus: 'ended',
        forecastSources: [],
        exposedAdminAreas: [],
        hazardTypeDetails: {},
    },
] as unknown as NrwEvent[];

function renderNrwEvents(
    selectedEvent: NrwEvent | undefined,
    overrides?: Partial<NrwEventsContextProps>,
) {
    const onEventSelect = vi.fn();
    const contextValue: NrwEventsContextProps = {
        events,
        pending: false,
        errored: false,
        selectedEvent,
        ...overrides,
        eventNotFound: false,
        hoveredEventId: undefined,
        onEventSelect,
        onEventHoverChange: vi.fn(),
    };

    render(
        <NrwEventsContext.Provider value={contextValue}>
            <NrwEvents />
        </NrwEventsContext.Provider>,
        { wrapper: TestProviders },
    );

    return { onEventSelect };
}

describe('NrwEvents', () => {
    test('heads the full list with a plain title and opens an event from its card', () => {
        // Arrange
        const { onEventSelect } = renderNrwEvents(undefined);

        // Act
        fireEvent.click(screen.getByRole('button', { name: /Tendaho/ }));

        // Assert
        expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent(/^Events\s*2$/);
        expect(screen.queryByRole('button', { name: /all events/i })).toBeNull();
        expect(onEventSelect).toHaveBeenCalledWith(1, expect.anything());
    });

    test('keeps the status info button of an ended event separate from its card button', () => {
        // Arrange
        const { onEventSelect } = renderNrwEvents(undefined);
        const buttons = screen.getAllByRole('button');
        const cardButtons = [
            screen.getByRole('button', { name: /Tendaho/ }),
            screen.getByRole('button', { name: /Adaitu/ }),
        ];
        const infoButton = buttons.find((button) => !cardButtons.includes(button));

        // Act
        fireEvent.click(infoButton as HTMLElement);

        // Assert
        expect(buttons).toHaveLength(3);
        expect(buttons.some((button) => button.querySelector('button'))).toBe(false);
        expect(onEventSelect).not.toHaveBeenCalled();
    });

    test('heads the selected event with the only button, which goes back to all events', () => {
        // Arrange
        const { onEventSelect } = renderNrwEvents(events[0]);
        const backButton = screen.getByRole('button', { name: /all events/i });

        // Act
        fireEvent.click(backButton);

        // Assert
        expect(backButton).toHaveTextContent(/^All events\s*2$/);
        expect(screen.getAllByRole('button')).toEqual([backButton]);
        expect(onEventSelect).toHaveBeenCalledWith(undefined);
    });

    test('shows the empty state without an event count when there are no events', () => {
        // Arrange & Act
        renderNrwEvents(undefined, { events: [] });

        // Assert
        expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent(/^Events$/);
        expect(screen.getByRole('status', { name: 'No active events' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 5 })).toHaveTextContent(/^No active events$/);
        expect(
            screen.getByText('The monitored areas currently show no active hazard alerts.'),
        ).toBeInTheDocument();
    });

    test('shows the error message instead of the empty state when events fail to load', () => {
        // Arrange & Act
        renderNrwEvents(undefined, { events: undefined, errored: true });

        // Assert
        expect(screen.getByText('Events could not be loaded.')).toBeInTheDocument();
        expect(screen.queryByText('No active events')).toBeNull();
    });
});
