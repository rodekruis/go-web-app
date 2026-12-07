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

    test('does not move the map to the map view it wrote itself, rounded', () => {
        // Arrange
        const { fake, rerenderMapView } = setup(eventView);
        fake.setCamera({ center: { lng: 34.77301249, lat: -16.04204949 }, zoom: 9.334 });

        // Act
        rerenderMapView(createMapView(34.773012, -16.042049, 9.33));

        // Assert
        expect(fake.flyToCalls).toHaveLength(0);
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
