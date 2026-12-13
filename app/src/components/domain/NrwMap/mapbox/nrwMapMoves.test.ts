import {
    describe,
    expect,
    test,
} from 'vitest';

import createFakeMapboxMap from '#utils/testing/createFakeMapboxMap';

import {
    isReplacedNrwMapMove,
    startNrwMapMove,
} from './nrwMapMoves';

describe('nrwMapMoves', () => {
    test('the latest move is not replaced', () => {
        // Arrange
        const { map } = createFakeMapboxMap();

        // Act
        const eventData = startNrwMapMove(map);

        // Assert
        expect(isReplacedNrwMapMove(map, eventData)).toBe(false);
    });

    test('a move is replaced once a newer move starts', () => {
        // Arrange
        const { map } = createFakeMapboxMap();
        // Move 1
        const firstEventData = startNrwMapMove(map);

        // Act
        // Move 2 that replaces move 1
        startNrwMapMove(map);

        // Assert
        expect(isReplacedNrwMapMove(map, firstEventData)).toBe(true);
    });

    test('a move the user makes is not replaced', () => {
        // Arrange
        const { map } = createFakeMapboxMap();
        startNrwMapMove(map);

        // Act
        const isReplaced = isReplacedNrwMapMove(map, { originalEvent: {} });

        // Assert
        expect(isReplaced).toBe(false);
    });

    test('a move on another map does not replace a move', () => {
        // Arrange
        const { map } = createFakeMapboxMap();
        const { map: otherMap } = createFakeMapboxMap();
        const eventData = startNrwMapMove(map);

        // Act
        startNrwMapMove(otherMap);

        // Assert
        expect(isReplacedNrwMapMove(map, eventData)).toBe(false);
    });
});
