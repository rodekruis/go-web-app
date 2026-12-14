import { useEffect } from 'react';
import { isNotDefined } from '@togglecorp/fujs';
import { type Map as MapboxMap } from 'mapbox-gl-v3';

import { type MapView } from '#views/CountryProfileNationalRiskWatch/types';

// Wider than the rounding of the map view that the map writes.
const zoomTolerance = 0.01;
const coordinateTolerance = 0.00001;

// Mapbox passes this to the events of the move, also to the "moveend" of a move that
// another move interrupts, e.g. when the back button is clicked again during the animation.
const followMapViewEventKey = 'nrwFollowMapView';
export const followMapViewEventData = { [followMapViewEventKey]: true };

// The map moves to the map view of the url itself, so it must not write that move back:
// an interrupted move would replace the map view of the history entry with one halfway.
export function isFollowMapViewMove(event: object) {
    return followMapViewEventKey in event;
}

// Animate the map to the map view of the url on the browser back and forward buttons.
// The map view that the map wrote to the url itself is not followed.
function useNrwMapFollowView(map: MapboxMap | undefined, mapView: MapView) {
    const { center, zoom, followCenterAndZoom } = mapView;

    useEffect(() => {
        if (isNotDefined(map) || !followCenterAndZoom) {
            return;
        }

        // The map is already at the view when the page opens, and when a history entry
        // has the view of the entry before it. The url holds the view rounded.
        const mapCenter = map.getCenter();
        const isAtView = Math.abs(map.getZoom() - zoom) < zoomTolerance
            && Math.abs(mapCenter.lat - center.lat) < coordinateTolerance
            && Math.abs(mapCenter.lng - center.lng) < coordinateTolerance;
        if (isAtView) {
            // A move that is still on its way elsewhere would end there, e.g. when the
            // forward button reverts the back button before the map left the view.
            if (map.isEasing()) {
                map.stop();
            }
            return;
        }

        // The same animation as fitting the map, which Mapbox skips for reduced motion.
        map.flyTo({ center, zoom }, followMapViewEventData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [map, followCenterAndZoom, center.lng, center.lat, zoom]);
}

export default useNrwMapFollowView;
