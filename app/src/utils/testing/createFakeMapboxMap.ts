import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';
import { type Map as MapboxMap } from 'mapbox-gl-v3';

type LayerSpecification = Parameters<MapboxMap['addLayer']>[0];
type FitBounds = Parameters<MapboxMap['fitBounds']>[0];
type FlyToOptions = Parameters<MapboxMap['flyTo']>[0];
type EventData = Parameters<MapboxMap['flyTo']>[1];

interface FakeCamera {
    center: { lng: number; lat: number };
    zoom: number;
}

// The source a layer uses. Mapbox registers an inline source under the id of its layer.
function getSourceId(layer: LayerSpecification) {
    if (!('source' in layer)) return undefined;

    return typeof layer.source === 'object' ? layer.id : layer.source;
}

type FakeEventHandler = (event: unknown) => void;
type FakeLayerIds = string | string[];

// A listener on several layers is kept under each of them.
function resolveListener(
    layerIdsOrHandler: FakeLayerIds | FakeEventHandler,
    handler: FakeEventHandler | undefined,
): [string[] | undefined, FakeEventHandler | undefined] {
    if (typeof layerIdsOrHandler === 'function') {
        return [undefined, layerIdsOrHandler];
    }
    return [[layerIdsOrHandler].flat(), handler];
}

// The subset of the Mapbox map that the NRW layer hooks use. It records every
// call in order so a test can assert the layer lifecycle sequence. Mapbox reports
// a wrong source order as an error event; the fake throws so the test fails.
interface FakeMapboxMap {
    map: MapboxMap;
    calls: string[];
    fitBoundsCalls: FitBounds[];
    fitBoundsEventData: EventData[];
    flyToCalls: { options: FlyToOptions; eventData: EventData }[];
    // Where the map is, as if a move has ended there.
    setCamera: (camera: FakeCamera) => void;
    canvas: { style: { cursor: string } };
    getLayerSpecification: (id: string) => LayerSpecification | undefined;
    getVisibility: (id: string) => string | undefined;
    getFeatureState: (source: string, id: unknown) => object | undefined;
    setRenderedFeatures: (features: unknown[]) => void;
    simulateEvent: (event: string, payload: unknown, layerId?: string) => void;
}

function createFakeMapboxMap(): FakeMapboxMap {
    const layers = new Map<string, LayerSpecification>();
    const visibilities = new Map<string, string>();
    const sources = new Set<string>();
    const featureStates = new Map<string, Map<unknown, object>>();
    const listeners = new Map<string, Set<FakeEventHandler>>();
    const canvas = { style: { cursor: '' } };
    const calls: string[] = [];
    const fitBoundsCalls: FitBounds[] = [];
    const fitBoundsEventData: EventData[] = [];
    const flyToCalls: { options: FlyToOptions; eventData: EventData }[] = [];
    let camera: FakeCamera = { center: { lng: 0, lat: 0 }, zoom: 0 };
    let easing = false;
    let renderedFeatures: unknown[] = [];
    let style: object | undefined = {};

    function listenerKey(event: string, layerId?: string) {
        return isDefined(layerId) ? `${event} ${layerId}` : event;
    }

    function assertStyle(method: string) {
        if (isNotDefined(style)) {
            throw new TypeError(`Cannot read map.style in ${method}(): the map was removed`);
        }
    }

    const fakeMap = {
        get style() {
            return style;
        },
        addLayer(layer: LayerSpecification) {
            calls.push(`addLayer ${layer.id}`);
            assertStyle('addLayer');
            if (layers.has(layer.id)) {
                throw new Error(`Layer with id "${layer.id}" already exists on this map`);
            }
            if ('source' in layer && typeof layer.source === 'string' && !sources.has(layer.source)) {
                throw new Error(`Source "${layer.source}" not found`);
            }
            layers.set(layer.id, layer);
            // Mapbox shows a new layer unless its layout says otherwise.
            const visibility = 'layout' in layer ? layer.layout?.visibility : undefined;
            visibilities.set(layer.id, typeof visibility === 'string' ? visibility : 'visible');
            if ('source' in layer && typeof layer.source === 'object') {
                sources.add(layer.id);
            }
        },
        getLayer(id: string) {
            assertStyle('getLayer');
            return layers.get(id);
        },
        removeLayer(id: string) {
            calls.push(`removeLayer ${id}`);
            assertStyle('removeLayer');
            layers.delete(id);
            visibilities.delete(id);
        },
        getSource(id: string) {
            assertStyle('getSource');
            return sources.has(id) ? { id } : undefined;
        },
        removeSource(id: string) {
            calls.push(`removeSource ${id}`);
            assertStyle('removeSource');
            const usingLayer = [...layers.values()].find((layer) => getSourceId(layer) === id);
            if (isDefined(usingLayer)) {
                throw new Error(
                    `Source "${id}" cannot be removed while layer "${usingLayer.id}" is using it.`,
                );
            }
            sources.delete(id);
        },
        setLayoutProperty(id: string, name: string, value: string) {
            calls.push(`setLayoutProperty ${id} ${name} ${value}`);
            assertStyle('setLayoutProperty');
            if (name === 'visibility') {
                visibilities.set(id, value);
            }
        },
        remove() {
            calls.push('remove');
            style = undefined;
        },
        setFeatureState({ source, id }: { source: string; id: unknown }, state: object) {
            calls.push(`setFeatureState ${source} ${String(id)}`);
            assertStyle('setFeatureState');
            const states = featureStates.get(source) ?? new Map<unknown, object>();
            states.set(id, state);
            featureStates.set(source, states);
        },
        removeFeatureState({ source }: { source: string }) {
            calls.push(`removeFeatureState ${source}`);
            assertStyle('removeFeatureState');
            featureStates.delete(source);
        },
        on(
            event: string,
            layerIdsOrHandler: FakeLayerIds | FakeEventHandler,
            handler?: FakeEventHandler,
        ) {
            const [layerIds, resolvedHandler] = resolveListener(layerIdsOrHandler, handler);
            if (isNotDefined(resolvedHandler)) {
                throw new TypeError(`No handler passed to on("${event}")`);
            }
            (layerIds ?? [undefined]).forEach((layerId) => {
                const key = listenerKey(event, layerId);
                const handlers = listeners.get(key) ?? new Set<FakeEventHandler>();
                handlers.add(resolvedHandler);
                listeners.set(key, handlers);
            });
        },
        off(
            event: string,
            layerIdsOrHandler: FakeLayerIds | FakeEventHandler,
            handler?: FakeEventHandler,
        ) {
            const [layerIds, resolvedHandler] = resolveListener(layerIdsOrHandler, handler);
            (layerIds ?? [undefined]).forEach((layerId) => {
                listeners.get(listenerKey(event, layerId))?.delete(resolvedHandler!);
            });
        },
        queryRenderedFeatures() {
            return renderedFeatures;
        },
        fitBounds(bounds: FitBounds, _options?: unknown, eventData?: EventData) {
            calls.push('fitBounds');
            fitBoundsCalls.push(bounds);
            fitBoundsEventData.push(eventData);
        },
        // The fake does not animate: the camera stays until a test sets it, and the
        // move goes on until a test sets the camera or the move is stopped.
        flyTo(options: FlyToOptions, eventData?: EventData) {
            calls.push('flyTo');
            flyToCalls.push({ options, eventData });
            easing = true;
        },
        isEasing() {
            return easing;
        },
        stop() {
            calls.push('stop');
            easing = false;
        },
        getCenter() {
            return camera.center;
        },
        getZoom() {
            return camera.zoom;
        },
        getCanvas() {
            return canvas;
        },
    };

    return {
        // Only the methods above are implemented.
        map: fakeMap as unknown as MapboxMap,
        calls,
        fitBoundsCalls,
        fitBoundsEventData,
        flyToCalls,
        setCamera: (newCamera) => {
            camera = newCamera;
            easing = false;
        },
        canvas,
        getLayerSpecification: (id) => layers.get(id),
        getVisibility: (id) => visibilities.get(id),
        getFeatureState: (source, id) => featureStates.get(source)?.get(id),
        // Tests set the features the next queryRenderedFeatures call reports.
        setRenderedFeatures: (features) => {
            renderedFeatures = features;
        },
        // Fires the listeners for an event; with a layerId only the
        // layer-scoped listeners registered for that layer fire.
        simulateEvent: (event, payload, layerId) => {
            listeners.get(listenerKey(event, layerId))?.forEach((handler) => handler(payload));
        },
    };
}

export default createFakeMapboxMap;
