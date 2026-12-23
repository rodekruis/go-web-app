import {
    render,
    screen,
} from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import TestProviders from '#utils/testing/TestProviders';
import { type NrwEvent } from '#views/CountryProfileNationalRiskWatch/types';

import NrwEventChips from './index';

type NrwEventChipsEvent = Pick<
    NrwEvent,
    'alertClass' | 'eventStatus' | 'startAt' | 'reachesTriggerAt'
>;

// A local date keeps the day stable in every time zone
function localDate(day: number): string {
    return new Date(2026, 11, day, 12).toISOString();
}

function renderChips(overrides: Partial<NrwEventChipsEvent> = {}) {
    const event: NrwEventChipsEvent = {
        alertClass: 'high',
        eventStatus: 'imminent',
        startAt: localDate(25),
        reachesTriggerAt: null,
        ...overrides,
    };

    const { container } = render(
        <NrwEventChips event={event} />,
        { wrapper: TestProviders },
    );

    return container;
}

describe('NrwEventChips', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 22, 12));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test('shows the alert level and the start date of an upcoming event', () => {
        // Arrange & Act
        renderChips({ alertClass: 'medium' });

        // Assert
        expect(screen.getByText('Medium')).toBeInTheDocument();
        expect(screen.getByText('Starts: 25 Dec 2026')).toBeInTheDocument();
    });

    test('shows the start day of an ongoing event', () => {
        // Arrange & Act
        renderChips({ eventStatus: 'ongoing', startAt: localDate(20) });

        // Assert
        expect(screen.getByText('20 Dec - ongoing')).toBeInTheDocument();
    });

    test('shows that an event has ended', () => {
        // Arrange & Act
        renderChips({ eventStatus: 'ended', startAt: localDate(15) });

        // Assert
        expect(screen.getByText('Ended')).toBeInTheDocument();
    });

    test('shows no trigger for an event without a trigger', () => {
        // Arrange & Act
        const container = renderChips();

        // Assert
        expect(container).not.toHaveTextContent(/Trigger/);
    });

    test('shows the trigger date while the trigger threshold is still ahead', () => {
        // Arrange & Act
        renderChips({ reachesTriggerAt: localDate(27) });

        // Assert
        expect(screen.getByText('Trigger: 27 Dec 2026')).toBeInTheDocument();
    });

    test('shows that the event is triggered once the trigger threshold is reached', () => {
        // Arrange & Act
        renderChips({
            eventStatus: 'ongoing',
            startAt: localDate(19),
            reachesTriggerAt: localDate(21),
        });

        // Assert
        expect(screen.getByText('Triggered')).toBeInTheDocument();
    });
});
