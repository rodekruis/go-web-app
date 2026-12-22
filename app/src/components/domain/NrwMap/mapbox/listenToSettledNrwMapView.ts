import { type Map as MapboxMap } from 'mapbox-gl-v3';

import { isFollowMapViewMove } from './useNrwMapFollowView';

// Call the handler when the map has come to rest after a move, and not when a move ends
// because another one interrupts it: Mapbox fires "moveend" then too, halfway the move.
// A move to the map view of the url is not reported: the url has that view already.
function listenToSettledNrwMapView(map: MapboxMap, onSettled: () => void) {
    let hasEndedMove = false;

    function handleMoveStart() {
        hasEndedMove = false;
    }

    function handleMoveEnd(event: object) {
        hasEndedMove = !isFollowMapViewMove(event);
    }

    // Mapbox fires "idle" once no move is in progress and the map is rendered.
    function handleIdle() {
        if (!hasEndedMove) {
            return;
        }
        hasEndedMove = false;
        onSettled();
    }

    map.on('movestart', handleMoveStart);
    map.on('moveend', handleMoveEnd);
    map.on('idle', handleIdle);

    return () => {
        map.off('movestart', handleMoveStart);
        map.off('moveend', handleMoveEnd);
        map.off('idle', handleIdle);
    };
}

export default listenToSettledNrwMapView;
