import {
    useCallback,
    useMemo,
    useRef,
    useState,
} from 'react';
import {
    ListView,
    PageContainer,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import NrwAdminAreasProvider from '../../components/NrwAdminAreasProvider';
import NrwEventNotFoundBanner from '../../components/NrwEventNotFoundBanner';
import NrwEvents from '../../components/NrwEvents';
import NrwInvalidCountryError from '../../components/NrwInvalidCountryError';
import NrwLegendBanner from '../../components/NrwLegendBanner';
import NrwMap from '../../components/NrwMap';
import NrwNavbar from '../../components/NrwNavbar';
import NrwNoticeBanner from '../../components/NrwNoticeBanner';
import NrwPdfExport from '../../components/NrwPdfExport';
import NrwCountriesContext from '../../contexts/NrwCountriesContext';
import NrwEventsContext from '../../contexts/NrwEventsContext';
import NrwScreenCaptureContext, {
    type NrwScreenCaptureContextProps,
    type NrwScreenCaptureHandler,
} from '../../contexts/NrwScreenCaptureContext';
import useNrwCountries from '../../hooks/useNrwCountries';
import useNrwEvents from '../../hooks/useNrwEvents';
import useNrwLayers from '../../hooks/useNrwLayers';
import useNrwMapView from '../../hooks/useNrwMapView';
import useNrwSearchParams, { parseCountriesUrlParameter } from '../../hooks/useNrwSearchParams';
import { type NrwNavigation } from '../../types';
import { getEventCountries } from '../../utils/common';
import { getCountrySelectionViewState } from './viewUtils';

import i18n from './i18n.json';
import styles from './styles.module.css';

export type NrwDashboardVariant = 'page' | 'section';

export interface Props {
    navigation: NrwNavigation;
    countries?: string[];
    variant: NrwDashboardVariant;
}

function NrwDashboard(props: Props) {
    const {
        navigation,
        countries: countriesFromHost,
        variant,
    } = props;

    const strings = useTranslation(i18n);

    // Compare by value: a host may pass a new array on every render.
    const countriesKey = countriesFromHost?.join(',');
    const hostCountries = useMemo(
        () => (isDefined(countriesKey) ? parseCountriesUrlParameter(countriesKey) : undefined),
        [countriesKey],
    );

    // Child components should not have to know about URLs.
    const {
        isHistoryNavigation,
        zoomFromUrlParams,
        latitudeFromUrlParams,
        longitudeFromUrlParams,
        urlCountries,
        rawCountriesFromUrlParams,
        handleMapViewChange,
        selectedEventId,
        handleSelectedEventIdChange,
        layersFromUrlParams,
        setLayersFromUrlParams,
        placeCodeFromUrlParams,
        handleUrlPlaceCodeChange,
    } = useNrwSearchParams({ navigation, countries: hostCountries });

    const nrwCountriesContext = useNrwCountries();
    // TODO: We don't handle country request errors yet, but we should.
    const { supportedCountries, pending: countriesPending } = nrwCountriesContext;

    // Pure logic so separated into a util for testability.
    const {
        supportedUrlCountries,
        showUnsupportedCountriesNotice,
        showUnsupportedCountriesFullpageError,
        skipEventFetching,
        countrySelectionPending,
    } = getCountrySelectionViewState({
        // The host resolves its countries before mounting, so only the url can be unsupported.
        standalone: isNotDefined(hostCountries),
        supportedCountries,
        countriesPending,
        urlCountries,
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
        events,
        pending: eventsPending,
        selectedEvent,
        eventNotFound,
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

    const {
        availableLayers,
        visibleLayers,
        handleLayerToggle,
    } = useNrwLayers({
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

    const exportButton = (
        <NrwPdfExport
            eventsPanelRef={eventsPanelRef}
            legendBannerRef={legendBannerRef}
            countries={countries}
            disabled={showUnsupportedCountriesFullpageError}
        />
    );

    const content = showUnsupportedCountriesFullpageError ? (
        <NrwInvalidCountryError />
    ) : (
        <NrwAdminAreasProvider
            event={selectedEvent}
            urlPlaceCode={placeCodeFromUrlParams}
            onUrlPlaceCodeChange={handleUrlPlaceCodeChange}
        >
            {variant === 'section' && eventNotFound && (
                <NrwEventNotFoundBanner key={selectedEventId} />
            )}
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
                    {variant === 'page' ? (
                        <div className={styles.page}>
                            <NrwNavbar actions={exportButton}>
                                {showUnsupportedCountriesNotice && (
                                    <NrwNoticeBanner
                                        key={rawCountriesFromUrlParams.join(',')}
                                        message={strings.nrwUnsupportedCountriesMessage}
                                    />
                                )}
                                {eventNotFound && (
                                    <NrwEventNotFoundBanner key={selectedEventId} />
                                )}
                            </NrwNavbar>
                            <PageContainer
                                className={styles.mainSectionContainer}
                                contentClassName={styles.mainSection}
                                contentAs="main"
                            >
                                {content}
                            </PageContainer>
                        </div>
                    ) : content}
                </NrwScreenCaptureContext.Provider>
            </NrwEventsContext.Provider>
        </NrwCountriesContext.Provider>
    );
}

export default NrwDashboard;
