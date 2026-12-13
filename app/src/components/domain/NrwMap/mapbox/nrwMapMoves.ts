import { type Map as MapboxMap } from 'mapbox-gl-v3';

const moveIdEventKey = 'nrwMoveId';

const latestMoveIds = new WeakMap<MapboxMap, number>();
let lastMoveId = 0;

export function startNrwMapMove(map: MapboxMap) {
    lastMoveId += 1;
    latestMoveIds.set(map, lastMoveId);

    return { [moveIdEventKey]: lastMoveId };
}

export function isReplacedNrwMapMove(map: MapboxMap, event: object) {
    if (!(moveIdEventKey in event)) {
        return false;
    }

    return event[moveIdEventKey] !== latestMoveIds.get(map);
}
