import {
    act,
    renderHook,
} from '@testing-library/react';
import {
    beforeEach,
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import {
    type CountryCodeIso3,
    type NrwEvent,
} from '../types';
import { useNrwRequest } from '../utils/restRequest';
import useNrwEvents from './useNrwEvents';

vi.mock('../utils/restRequest', () => ({ useNrwRequest: vi.fn() }));

const floodEvent = { eventId: 9, hazardType: 'floods' } as NrwEvent;
const droughtEvent = { eventId: 11, hazardType: 'drought' } as NrwEvent;

function renderNrwEvents(
    {
        selectedEventId,
        skipEventFetching = false,
        countrySelectionPending = false,
        countries = ['ETH' as CountryCodeIso3],
    }: {
        selectedEventId?: NrwEvent['eventId'];
        skipEventFetching?: boolean;
        countrySelectionPending?: boolean;
        countries?: CountryCodeIso3[];
    } = {},
) {
    const onSelectedEventIdChange = vi.fn();

    const { result } = renderHook(() => useNrwEvents({
        countries,
        skipEventFetching,
        countrySelectionPending,
        selectedEventId,
        onSelectedEventIdChange,
    }));

    return { result, onSelectedEventIdChange };
}

describe('useNrwEvents', () => {
    beforeEach(() => {
        vi.mocked(useNrwRequest).mockReset().mockReturnValue({
            response: [floodEvent, droughtEvent],
            pending: false,
            error: undefined,
        } as unknown as ReturnType<typeof useNrwRequest>);
    });

    test('fetches all events when no countries were provided', () => {
        // Arrange
        renderNrwEvents({ countries: [] });

        // Act
        const requestOptions = vi.mocked(useNrwRequest).mock.calls[0]?.[0];

        // Assert
        expect(requestOptions).toEqual(expect.objectContaining({
            skip: false,
            query: { active: true, countryCodesIso3: undefined },
        }));
    });

    test('filters events by supported countries', () => {
        // Arrange
        renderNrwEvents({ countries: ['ETH', 'MWI'] as CountryCodeIso3[] });

        // Act
        const requestOptions = vi.mocked(useNrwRequest).mock.calls[0]?.[0];

        // Assert
        expect(requestOptions).toEqual(expect.objectContaining({
            skip: false,
            query: { active: true, countryCodesIso3: 'ETH,MWI' },
        }));
    });

    test('skips fetching when no requested countries are supported', () => {
        // Arrange
        renderNrwEvents({ skipEventFetching: true, countries: [] });

        // Act
        const requestOptions = vi.mocked(useNrwRequest).mock.calls[0]?.[0];

        // Assert
        expect(requestOptions).toEqual(expect.objectContaining({
            skip: true,
            query: { active: true, countryCodesIso3: undefined },
        }));
    });

    test('reports pending while country selection is pending', () => {
        // Arrange
        const { result } = renderNrwEvents({
            skipEventFetching: true,
            countrySelectionPending: true,
        });

        // Act
        const { pending } = result.current;

        // Assert
        expect(pending).toBe(true);
        expect(useNrwRequest).toHaveBeenCalledWith(expect.objectContaining({ skip: true }));
    });

    test('reports the hazard type of the selected event', () => {
        // Arrange
        const { result, onSelectedEventIdChange } = renderNrwEvents();

        // Act
        act(() => {
            result.current.onEventSelect(9);
        });

        // Assert
        expect(onSelectedEventIdChange.mock.calls).toEqual([[9, 'floods']]);
    });

    test('reports no event and no hazard type when the event is cleared', () => {
        // Arrange
        const { result, onSelectedEventIdChange } = renderNrwEvents();

        // Act
        act(() => {
            result.current.onEventSelect(undefined);
        });

        // Assert
        expect(onSelectedEventIdChange.mock.calls).toEqual([[undefined, undefined]]);
    });

    test('reports no hazard type when the event is unknown', () => {
        // Arrange
        const { result, onSelectedEventIdChange } = renderNrwEvents();

        // Act
        act(() => {
            result.current.onEventSelect(42);
        });

        // Assert
        expect(onSelectedEventIdChange.mock.calls).toEqual([[42, undefined]]);
    });

    describe('eventNotFound', () => {
        test('is true when the selected event is not in the list', () => {
            // Arrange
            const { result } = renderNrwEvents({ selectedEventId: 42 });

            // Act
            const { eventNotFound } = result.current;

            // Assert
            expect(eventNotFound).toBe(true);
        });

        test('is false when no event is selected', () => {
            // Arrange
            const { result } = renderNrwEvents();

            // Act
            const { eventNotFound } = result.current;

            // Assert
            expect(eventNotFound).toBe(false);
        });

        test('is false when the selected event exists', () => {
            // Arrange
            const { result } = renderNrwEvents({ selectedEventId: 9 });

            // Act
            const { eventNotFound } = result.current;

            // Assert
            expect(eventNotFound).toBe(false);
        });

        test('is false while events are pending', () => {
            // Arrange
            vi.mocked(useNrwRequest).mockReturnValue({
                response: undefined,
                pending: true,
                error: undefined,
            } as unknown as ReturnType<typeof useNrwRequest>);

            const { result } = renderNrwEvents({ selectedEventId: 42 });

            // Act
            const { eventNotFound } = result.current;

            // Assert
            expect(eventNotFound).toBe(false);
        });
    });
});
