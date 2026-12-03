import {
    useCallback,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    Container,
    ListView,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { isDefined } from '@togglecorp/fujs';

import NrwEventNotFoundBanner from '#components/domain/NrwEventNotFoundBanner';
import NrwEvents from '#components/domain/NrwEvents';
import NrwInvalidCountryError from '#components/domain/NrwInvalidCountryError';
import NrwLegendBanner from '#components/domain/NrwLegendBanner';
import NrwMap from '#components/domain/NrwMap';
import NrwNavbar from '#components/domain/NrwNavbar';
import NrwNoticeBanner from '#components/domain/NrwNoticeBanner';
import NrwPdfExport from '#components/domain/NrwPdfExport';
import Page from '#components/Page';
import {
    appTitle,
    nrwStandalone,
} from '#config';

import NrwCountriesContext from './contexts/NrwCountriesContext';
import NrwEventsContext from './contexts/NrwEventsContext';
import NrwScreenCaptureContext, {
    type NrwScreenCaptureContextProps,
    type NrwScreenCaptureHandler,
} from './contexts/NrwScreenCaptureContext';
import useNrwCountries from './hooks/useNrwCountries';
import useNrwEvents from './hooks/useNrwEvents';
import useNrwLayers from './hooks/useNrwLayers';
import useNrwMapView from './hooks/useNrwMapView';
import useNrwSearchParams from './hooks/useNrwSearchParams';
import NrwAdminAreasProvider from './NrwAdminAreasProvider';
import { getEventCountries } from './utils';
import { getCountrySelectionViewState } from './viewUtils';

import i18n from './i18n.json';
import styles from './styles.module.css';

// eslint-disable-next-line import/prefer-default-export
export function Component() {
    const strings = useTranslation(i18n);

    // Child components should not have to know about URLs.
    const {
        isHistoryNavigation,
        zoomFromUrlParams,
        latitudeFromUrlParams,
        longitudeFromUrlParams,
        urlCountries,
        routingCountryPending,
        rawCountriesFromUrlParams,
        handleMapViewChange,
        selectedEventId,
        handleSelectedEventIdChange,
        layersFromUrlParams,
        setLayersFromUrlParams,
        placeCodeFromUrlParams,
        handleUrlPlaceCodeChange,
    } = useNrwSearchParams();

    const nrwCountriesContext = useNrwCountries();
    // TODO: We don't handle country request errors yet, but we should.
    const { supportedCountries, pending: countriesPending } = nrwCountriesContext;
    const standalone = nrwStandalone ?? false;

    // Pure logic so separated into a util for testability.
    const {
        supportedUrlCountries,
        showUnsupportedCountriesNotice,
        showUnsupportedCountriesFullpageError,
        skipEventFetching,
        countrySelectionPending,
    } = getCountrySelectionViewState({
        standalone,
        supportedCountries,
        countriesPending,
        urlCountries,
        routingCountryPending,
        rawCountriesFromUrlParams,
    });

    const nrwEventsContext = useNrwEvents({
        skipEventFetching,
        countries: supportedUrlCountries,
        countrySelectionPending,
        selectedEventId,
        onSelectedEventIdChange: handleSelectedEventIdChange,
    });
    const {
        events, pending: eventsPending, selectedEvent, eventNotFound,
    } = nrwEventsContext;

    const eventCountries = getEventCountries(events ?? []);
    const countries = urlCountries?.length ? urlCountries : eventCountries;

    const mapCountries = isDefined(selectedEvent)
        ? undefined // NrwShapeLayer will handle the map zoom when an event is selected.
        : countries;

    const { mapView, preserveMapView } = useNrwMapView({
        urlZoom: zoomFromUrlParams,
        urlLatitude: latitudeFromUrlParams,
        urlLongitude: longitudeFromUrlParams,
        countries: mapCountries,
        countriesPending: isDefined(selectedEventId) && eventsPending,
        isHistoryNavigation,
    });

    const { availableLayers, visibleLayers, handleLayerToggle } = useNrwLayers({
        visibleLayers: layersFromUrlParams,
        onVisibleLayersChange: setLayersFromUrlParams,
        selectedEvent,
    });

    // The actual screen capture function is down in the component tree and
    // specific to the mapping library. It will be available after the map has
    // loaded.
    // We pass down registerScreenCapture which registers the mapping library
    // specific code with NrwScreenCaptureContext. That context is then used by
    // the PDF export button.
    const [takeScreenCapture, setTakeScreenCapture] = useState<NrwScreenCaptureHandler>();
    // Wrap in a plain callback: a raw state setter would invoke the handler
    // argument as a state updater function.
    const registerScreenCapture = useCallback((handler: NrwScreenCaptureHandler | undefined) => {
        setTakeScreenCapture(handler ? () => handler : undefined);
    }, []);
    const nrwScreenCaptureContext = useMemo<NrwScreenCaptureContextProps>(
        () => ({ takeScreenCapture }),
        [takeScreenCapture],
    );
    const eventsPanelRef = useRef<HTMLDivElement>(null);
    const legendBannerRef = useRef<HTMLDivElement>(null);

    // Standalone only: embedded mode has no navbar to put the button in.
    const exportButton = standalone ? (
        <NrwPdfExport
            eventsPanelRef={eventsPanelRef}
            legendBannerRef={legendBannerRef}
            countries={countries}
            disabled={showUnsupportedCountriesFullpageError}
        />
    ) : undefined;

    const content = showUnsupportedCountriesFullpageError ? (
        <NrwInvalidCountryError />
    ) : (
        <NrwAdminAreasProvider
            event={selectedEvent}
            urlPlaceCode={placeCodeFromUrlParams}
            onUrlPlaceCodeChange={handleUrlPlaceCodeChange}
        >
            {!standalone && eventNotFound && <NrwEventNotFoundBanner key={selectedEventId} />}
            <div className={styles.mapAndLegend}>
                <ListView
                    className={styles.mapGrid}
                    layout="grid"
                    withSidebar
                    sidebarSize="lg"
                    gridContentClassName={styles.eventsHeight}
                >
                    <NrwMap
                        mapView={mapView}
                        preserveMapView={preserveMapView}
                        onMapViewChange={handleMapViewChange}
                        availableLayers={availableLayers}
                        visibleLayers={visibleLayers}
                        onLayerToggle={handleLayerToggle}
                        registerScreenCapture={registerScreenCapture}
                    />
                    <NrwEvents elementRef={eventsPanelRef} />
                </ListView>
                <NrwLegendBanner
                    availableLayers={availableLayers}
                    visibleLayers={visibleLayers}
                    elementRef={legendBannerRef}
                />
            </div>
        </NrwAdminAreasProvider>
    );

    return (
        <NrwCountriesContext.Provider value={nrwCountriesContext}>
            <NrwEventsContext.Provider value={nrwEventsContext}>
                <NrwScreenCaptureContext.Provider value={nrwScreenCaptureContext}>
                    {standalone ? (
                        <div className={styles.countryProfileNrwStandalone}>
                            <NrwNavbar actions={exportButton}>
                                {showUnsupportedCountriesNotice && (
                                    <NrwNoticeBanner
                                        key={rawCountriesFromUrlParams.join(',')}
                                        message={strings.nrwUnsupportedCountriesMessage}
                                    />
                                )}
                                {eventNotFound && <NrwEventNotFoundBanner key={selectedEventId} />}
                            </NrwNavbar>
                            <Page
                                className={styles.page}
                                title={appTitle}
                                mainSectionContainerClassName={styles.mainSectionContainer}
                                mainSectionClassName={styles.mainSection}
                            >
                                {content}
                            </Page>
                        </div>
                    ) : (
                        <Container heading={strings.nationalRiskWatchHeading}>{content}</Container>
                    )}
                </NrwScreenCaptureContext.Provider>
            </NrwEventsContext.Provider>
        </NrwCountriesContext.Provider>
    );
}

Component.displayName = 'CountryProfileNationalRiskWatch';
