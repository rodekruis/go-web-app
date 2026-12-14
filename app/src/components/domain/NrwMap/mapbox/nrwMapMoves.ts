import { type Map as MapboxMap } from 'mapbox-gl-v3';

// When a move starts during another one, Mapbox stops the other move and fires its
// "moveend" halfway. That map view must not be written: following it would stop the
// newer move. A move is replaced when the app started a newer move after it started,
// whether the move itself came from the app, a zoom button or the user.
interface NrwMapMoves {
    latestStartedMoveId: number;
    currentMoveStartedAtId: number;
}

const movesPerMap = new WeakMap<MapboxMap, NrwMapMoves>();

function getMoves(map: MapboxMap) {
    let moves = movesPerMap.get(map);
    if (!moves) {
        moves = { latestStartedMoveId: 0, currentMoveStartedAtId: 0 };
        movesPerMap.set(map, moves);
    }
    return moves;
}

// Call right before the app starts a move, so the move it interrupts counts as replaced.
export function startNrwMapMove(map: MapboxMap) {
    getMoves(map).latestStartedMoveId += 1;
}

// Call on every "movestart".
export function trackNrwMapMoveStart(map: MapboxMap) {
    const moves = getMoves(map);
    moves.currentMoveStartedAtId = moves.latestStartedMoveId;
}

// Call on "moveend".
export function isReplacedNrwMapMove(map: MapboxMap) {
    const moves = getMoves(map);
    return moves.currentMoveStartedAtId !== moves.latestStartedMoveId;
}
