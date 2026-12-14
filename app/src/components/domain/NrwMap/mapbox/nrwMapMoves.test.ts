import {
    describe,
    expect,
    test,
} from 'vitest';

import createFakeMapboxMap from '#utils/testing/createFakeMapboxMap';

import {
    isReplacedNrwMapMove,
    startNrwMapMove,
    trackNrwMapMoveStart,
} from './nrwMapMoves';

describe('nrwMapMoves', () => {
    test('a move the app starts that ends normally is not replaced', () => {
        // Arrange
        const { map } = createFakeMapboxMap();

        // Act
        startNrwMapMove(map);
        trackNrwMapMoveStart(map);

        // Assert
        expect(isReplacedNrwMapMove(map)).toBe(false);
    });

    test('a move the app starts is replaced once the app starts a newer move', () => {
        // Arrange
        const { map } = createFakeMapboxMap();
        startNrwMapMove(map);
        trackNrwMapMoveStart(map);

        // Act
        startNrwMapMove(map);

        // Assert
        expect(isReplacedNrwMapMove(map)).toBe(true);
    });

    test('a user move that ends normally is not replaced', () => {
        // Arrange
        const { map } = createFakeMapboxMap();
        startNrwMapMove(map);
        trackNrwMapMoveStart(map);

        // Act
        trackNrwMapMoveStart(map);

        // Assert
        expect(isReplacedNrwMapMove(map)).toBe(false);
    });

    test('a user move is replaced once the app starts a newer move', () => {
        // Arrange
        const { map } = createFakeMapboxMap();
        trackNrwMapMoveStart(map);

        // Act
        startNrwMapMove(map);

        // Assert
        expect(isReplacedNrwMapMove(map)).toBe(true);
    });

    test('a move on another map does not replace a move', () => {
        // Arrange
        const { map } = createFakeMapboxMap();
        const { map: otherMap } = createFakeMapboxMap();
        startNrwMapMove(map);
        trackNrwMapMoveStart(map);

        // Act
        startNrwMapMove(otherMap);

        // Assert
        expect(isReplacedNrwMapMove(map)).toBe(false);
    });
});
