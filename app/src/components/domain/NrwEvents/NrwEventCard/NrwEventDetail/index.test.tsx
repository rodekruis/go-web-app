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

import NrwEventDetail from './index';

// A local date keeps the day stable in every time zone
function localDate(day: number, hour = 12): string {
    return new Date(2026, 11, day, hour).toISOString();
}

function renderDetail(overrides: Partial<NrwEvent> = {}) {
    const event = {
        eventId: 1,
        eventLabel: 'Chikwawa',
        hazardType: 'floods',
        alertClass: 'high',
        eventStatus: 'imminent',
        startAt: localDate(25),
        reachesTriggerAt: null,
        firstIssuedAt: localDate(20),
        lastUpdatedAt: localDate(22),
        forecastSources: [],
        exposedAdminAreas: {},
        hazardTypeDetails: {},
        ...overrides,
    } as unknown as NrwEvent;

    render(
        <NrwEventDetail event={event} />,
        { wrapper: TestProviders },
    );

    return screen.getByRole('group');
}

describe('NrwEventDetail', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(new Date(2026, 11, 22, 12));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test.each([
        { day: 22, hour: 18, expected: 'Today, 22 Dec 2026' },
        { day: 23, hour: 12, expected: 'Tomorrow, 23 Dec 2026' },
        { day: 25, hour: 12, expected: 'In 3 days, 25 Dec 2026' },
    ])('shows when an upcoming event is forecasted to start: $expected', ({ day, hour, expected }) => {
        // Arrange & Act
        const detail = renderDetail({ startAt: localDate(day, hour) });

        // Assert
        expect(detail).toHaveTextContent(`Forecasted to start:${expected}`);
    });

    test('shows when an ongoing event started', () => {
        // Arrange & Act
        const detail = renderDetail({ eventStatus: 'ongoing', startAt: localDate(20) });

        // Assert
        expect(detail).toHaveTextContent('Started:20 Dec 2026');
        expect(detail).not.toHaveTextContent('Forecasted to start');
    });

    test('shows no trigger row and the alert advisory for an event without a trigger', () => {
        // Arrange & Act
        const detail = renderDetail();

        // Assert
        expect(detail).not.toHaveTextContent('trigger threshold:');
        expect(detail).toHaveTextContent('Advisory:Alert - Notify relevant stakeholders');
    });

    test('shows when a started event reaches its trigger threshold', () => {
        // Arrange & Act
        const detail = renderDetail({
            eventStatus: 'ongoing',
            startAt: localDate(20),
            reachesTriggerAt: localDate(24),
        });

        // Assert
        expect(detail).toHaveTextContent('Started:20 Dec 2026');
        expect(detail).toHaveTextContent('Reaches trigger threshold:In 2 days, 24 Dec 2026');
        expect(detail).toHaveTextContent('Advisory:Trigger threshold met - follow agreed protocol');
    });

    test('shows when the trigger threshold was reached', () => {
        // Arrange & Act
        const detail = renderDetail({
            eventStatus: 'ongoing',
            startAt: localDate(19),
            reachesTriggerAt: localDate(21),
        });

        // Assert
        expect(detail).toHaveTextContent('Reached trigger threshold:21 Dec 2026');
        expect(detail).not.toHaveTextContent('Reaches trigger threshold');
    });

    test('shows when the event was first detected and last updated', () => {
        // Arrange & Act
        const detail = renderDetail();

        // Assert
        expect(detail).toHaveTextContent(
            'First detected on: 20 Dec 2026, Updated on: 22 Dec 2026',
        );
    });
});
