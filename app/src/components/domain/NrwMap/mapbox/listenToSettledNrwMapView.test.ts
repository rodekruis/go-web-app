import {
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import createFakeMapboxMap from '#utils/testing/createFakeMapboxMap';

import listenToSettledNrwMapView from './listenToSettledNrwMapView';
// The event data of a move to the map view of the url, e.g. on the back button.
import { followMapViewEventData as followMapViewEvent } from './useNrwMapFollowView';

function setup() {
    const fake = createFakeMapboxMap();
    const onSettled = vi.fn();
    const stopListening = listenToSettledNrwMapView(fake.map, onSettled);

    return {
        onSettled,
        stopListening,
        startMove: () => fake.simulateEvent('movestart', {}),
        endMove: (event: object = {}) => fake.simulateEvent('moveend', event),
        idle: () => fake.simulateEvent('idle', {}),
    };
}

describe('listenToSettledNrwMapView', () => {
    test('reports once when the map comes to rest after a move', () => {
        // Arrange
        const {
            onSettled,
            startMove,
            endMove,
            idle,
        } = setup();
        startMove();
        endMove();

        // Act
        idle();
        idle();

        // Assert
        expect(onSettled).toHaveBeenCalledTimes(1);
    });

    test('does not report a move before the map comes to rest', () => {
        // Arrange
        const { onSettled, startMove, endMove } = setup();
        startMove();

        // Act
        endMove();

        // Assert
        expect(onSettled).not.toHaveBeenCalled();
    });

    test('does not report the end of a move that another move interrupts', () => {
        // Arrange: Mapbox ends the first move right before it starts the second.
        const {
            onSettled,
            startMove,
            endMove,
            idle,
        } = setup();
        startMove();
        endMove();
        startMove();

        // Act: the map renders while the second move is in progress.
        idle();

        // Assert
        expect(onSettled).not.toHaveBeenCalled();
    });

    test('reports the move that interrupted another one, once it comes to rest', () => {
        // Arrange
        const {
            onSettled,
            startMove,
            endMove,
            idle,
        } = setup();
        startMove();
        endMove();
        startMove();
        endMove();

        // Act
        idle();

        // Assert
        expect(onSettled).toHaveBeenCalledTimes(1);
    });

    test('does not report when the map renders without a move, e.g. after a layer loads', () => {
        // Arrange
        const { onSettled, idle } = setup();

        // Act
        idle();

        // Assert
        expect(onSettled).not.toHaveBeenCalled();
    });

    test('does not report a move to the map view of the url', () => {
        // Arrange
        const {
            onSettled,
            startMove,
            endMove,
            idle,
        } = setup();
        startMove();
        endMove(followMapViewEvent);

        // Act
        idle();

        // Assert
        expect(onSettled).not.toHaveBeenCalled();
    });

    test('does not report a move that a move to the map view of the url interrupts', () => {
        // Arrange: the back button is clicked before the map came to rest.
        const {
            onSettled,
            startMove,
            endMove,
            idle,
        } = setup();
        startMove();
        endMove();
        startMove();
        endMove(followMapViewEvent);

        // Act
        idle();

        // Assert
        expect(onSettled).not.toHaveBeenCalled();
    });

    test('reports a move of the user that interrupts a move to the map view of the url', () => {
        // Arrange
        const {
            onSettled,
            startMove,
            endMove,
            idle,
        } = setup();
        startMove();
        endMove(followMapViewEvent);
        startMove();
        endMove({ originalEvent: {} });

        // Act
        idle();

        // Assert
        expect(onSettled).toHaveBeenCalledTimes(1);
    });

    test('stops reporting after it stops listening', () => {
        // Arrange
        const {
            onSettled,
            stopListening,
            startMove,
            endMove,
            idle,
        } = setup();
        startMove();
        endMove();

        // Act
        stopListening();
        idle();

        // Assert
        expect(onSettled).not.toHaveBeenCalled();
    });
});
