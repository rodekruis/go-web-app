import { renderHook } from '@testing-library/react';
import {
    describe,
    expect,
    test,
} from 'vitest';

import createFakeMapboxMap from '#utils/testing/createFakeMapboxMap';
import NrwLngLat from '#views/CountryProfileNationalRiskWatch/NrwLngLat';
import {
    type Latitude,
    type Longitude,
    type MapView,
    type Zoom,
} from '#views/CountryProfileNationalRiskWatch/types';

import useNrwMapFollowView, { isFollowMapViewMove } from './useNrwMapFollowView';

function createMapView(longitude: number, latitude: number, zoom: number): MapView {
    return {
        center: new NrwLngLat(longitude as Longitude, latitude as Latitude),
        zoom: zoom as Zoom,
        followCenterAndZoom: true,
    };
}

// The view of the event, written to the url after the map fitted to it.
const eventView = createMapView(34.773012, -16.042049, 9.33);
// The view of all events, the history entry before it.
const overviewView = createMapView(34.273981, -13.279558, 4.97);

function setup(mapView: MapView) {
    const fake = createFakeMapboxMap();
    fake.setCamera({ center: mapView.center, zoom: mapView.zoom });
    const { rerender } = renderHook(
        (props: { mapView: MapView }) => useNrwMapFollowView(fake.map, props.mapView),
        { initialProps: { mapView } },
    );

    return {
        fake,
        rerenderMapView: (newMapView: MapView) => rerender({ mapView: newMapView }),
    };
}

describe('useNrwMapFollowView', () => {
    test('animates the map to the map view of a history entry, as a move of its own', () => {
        // Arrange
        const { fake, rerenderMapView } = setup(eventView);

        // Act: the back button
        rerenderMapView(overviewView);

        // Assert
        expect(fake.flyToCalls).toHaveLength(1);
        expect(fake.flyToCalls[0]?.options)
            .toEqual({ center: overviewView.center, zoom: overviewView.zoom });
        expect(isFollowMapViewMove(fake.flyToCalls[0]?.eventData ?? {})).toBe(true);
    });

    test('does not move the map that is at the map view of the history entry, rounded', () => {
        // Arrange: the map moved to the event, and ended a bit beside the rounded view it wrote.
        const { fake, rerenderMapView } = setup(overviewView);
        fake.setCamera({ center: { lng: 34.77301249, lat: -16.04204949 }, zoom: 9.334 });

        // Act
        rerenderMapView(eventView);

        // Assert
        expect(fake.flyToCalls).toHaveLength(0);
        expect(fake.calls).not.toContain('stop');
    });

    test('stops the move of the back button when the forward button reverts it at once', () => {
        // Arrange: the back button starts a move, which has not left the event yet.
        const { fake, rerenderMapView } = setup(eventView);
        rerenderMapView(overviewView);
        expect(fake.map.isEasing()).toBe(true);

        // Act: the forward button
        rerenderMapView(eventView);

        // Assert
        expect(fake.calls).toContain('stop');
        expect(fake.map.isEasing()).toBe(false);
        expect(fake.flyToCalls).toHaveLength(1);
    });

    test('does not move or stop the map for the map view that the map wrote to the url itself', () => {
        // Arrange: a move is in progress when the view of an earlier move reaches the url.
        const { fake, rerenderMapView } = setup(eventView);
        rerenderMapView(overviewView);
        fake.calls.length = 0;

        // Act
        rerenderMapView({ ...eventView, followCenterAndZoom: false });

        // Assert
        expect(fake.calls).toEqual([]);
        expect(fake.map.isEasing()).toBe(true);
    });

    test('does not move the map to a map view that is not from the url', () => {
        // Arrange
        const { fake, rerenderMapView } = setup(eventView);

        // Act
        rerenderMapView({ ...overviewView, followCenterAndZoom: undefined });

        // Assert
        expect(fake.flyToCalls).toHaveLength(0);
    });
});

describe('isFollowMapViewMove', () => {
    test('is false for a move of the user, or of fitting the map', () => {
        // Act & Assert
        expect(isFollowMapViewMove({ originalEvent: {} })).toBe(false);
        expect(isFollowMapViewMove({})).toBe(false);
    });
});
