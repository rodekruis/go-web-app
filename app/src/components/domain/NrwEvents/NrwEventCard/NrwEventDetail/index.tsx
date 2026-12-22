import {
    useCallback,
    useContext,
    useId,
    useState,
} from 'react';
import {
    faBullhorn,
    faChevronLeft,
    faClock,
    faDatabase,
    faMap,
    faTriangleExclamation,
} from '@fortawesome/pro-regular-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button } from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    getNumberOfDays,
    resolveToString,
} from '@ifrc-go/ui/utils';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import {
    formatNrwEventDate,
    getNrwSortedForecastSources,
    hasNrwEventReachedTrigger,
} from '#utils/nrw/events';
import NrwAdminAreasContext from '#views/CountryProfileNationalRiskWatch/NrwAdminAreasProvider/NrwAdminAreasContext';
import {
    type NrwEvent,
    type NrwForecastSource,
} from '#views/CountryProfileNationalRiskWatch/types';

import NrwDataSource from './NrwDataSource';
import NrwExposedAdminAreas from './NrwExposedAdminAreas';
import NrwFloodsEventDetails from './NrwFloodsEventDetails';

import i18n from './i18n.json';
import styles from './styles.module.css';

interface Props {
    className?: string;
    event: NrwEvent;
    // Id of the element that names the event, e.g. the event card header
    labelledBy?: string;
}

function NrwEventDetail(props: Props) {
    const { className, event, labelledBy } = props;

    const strings = useTranslation(i18n);
    const {
        parentAdminArea,
        selectedAdminArea,
        drillUp,
    } = useContext(NrwAdminAreasContext);
    const exposedAdminAreasHeadingId = useId();
    const [
        expandedForecastSourceName,
        setExpandedForecastSourceName,
    ] = useState<NrwForecastSource['name']>();

    const handleForecastSourceToggle = useCallback((name: NrwForecastSource['name']) => {
        setExpandedForecastSourceName(
            (previousName) => (previousName === name ? undefined : name),
        );
    }, []);

    const now = new Date();
    const isUpcoming = event.eventStatus === 'imminent';
    const hasReachedTrigger = hasNrwEventReachedTrigger(event, now);
    const canDrillUp = isDefined(parentAdminArea) || isDefined(selectedAdminArea);

    function formatUpcomingDate(value: string): string {
        const daysUntil = getNumberOfDays(now, new Date(value));
        const date = formatNrwEventDate(value);

        if (daysUntil === 0) {
            return resolveToString(strings.nrwEventDetailUpcomingToday, { date });
        }

        if (daysUntil === 1) {
            return resolveToString(strings.nrwEventDetailUpcomingTomorrow, { date });
        }

        return resolveToString(
            strings.nrwEventDetailUpcomingInDays,
            { days: daysUntil, date },
        );
    }

    return (
        <div
            className={_cs(styles.nrwEventDetail, className)}
            role="group"
            aria-labelledby={labelledBy}
        >
            <div className={styles.panels}>
                <div className={styles.fact}>
                    <div className={styles.factRow}>
                        <FontAwesomeIcon className={styles.icon} icon={faClock} />
                        {isUpcoming
                            ? strings.nrwEventDetailStartUpcomingLabel
                            : strings.nrwEventDetailStartReachedLabel}
                        <span className={styles.factValue}>
                            {isUpcoming
                                ? formatUpcomingDate(event.startAt)
                                : formatNrwEventDate(event.startAt)}
                        </span>
                    </div>
                    {isDefined(event.reachesTriggerAt) && (
                        <div className={styles.factRow}>
                            <FontAwesomeIcon
                                className={styles.icon}
                                icon={faTriangleExclamation}
                            />
                            {hasReachedTrigger
                                ? strings.nrwEventDetailTriggerReachedLabel
                                : strings.nrwEventDetailTriggerUpcomingLabel}
                            <span className={styles.factValue}>
                                {hasReachedTrigger
                                    ? formatNrwEventDate(event.reachesTriggerAt)
                                    : formatUpcomingDate(event.reachesTriggerAt)}
                            </span>
                        </div>
                    )}
                </div>
                <div className={styles.fact}>
                    <div className={styles.factRow}>
                        <FontAwesomeIcon className={styles.icon} icon={faBullhorn} />
                        {strings.nrwEventDetailAdvisoryLabel}
                        <span className={styles.factValue}>
                            {isDefined(event.reachesTriggerAt)
                                ? strings.nrwEventDetailAdvisoryTrigger
                                : strings.nrwEventDetailAdvisoryAlert}
                        </span>
                    </div>
                </div>
                <div className={styles.panel}>
                    <div className={styles.panelHeading}>
                        <FontAwesomeIcon className={styles.icon} icon={faMap} />
                        <span id={exposedAdminAreasHeadingId}>
                            {strings.nrwEventDetailExposedAdminAreasHeading}
                        </span>
                        {/* Always rendered, so the heading keeps its height when it shows */}
                        <Button
                            className={_cs(
                                styles.backButton,
                                !canDrillUp && styles.hidden,
                            )}
                            name={undefined}
                            colorVariant="text"
                            textSize="md"
                            spacingOffset={-2}
                            before={<FontAwesomeIcon icon={faChevronLeft} />}
                            onClick={drillUp}
                            disabled={!canDrillUp}
                            aria-hidden={!canDrillUp}
                            data-nrw-capture-exclude
                        >
                            {strings.nrwEventDetailBackButton}
                        </Button>
                    </div>
                    <NrwExposedAdminAreas labelledBy={exposedAdminAreasHeadingId} />
                </div>
                {event.hazardType === 'floods' && isDefined(event.hazardTypeDetails.floods) && (
                    <NrwFloodsEventDetails
                        floodsDetails={event.hazardTypeDetails.floods}
                        alertClass={event.alertClass}
                        startAt={event.startAt}
                    />
                )}
                {event.forecastSources.length > 0 && (
                    <div className={styles.panel}>
                        <div className={styles.panelHeading}>
                            <FontAwesomeIcon
                                className={styles.icon}
                                icon={faDatabase}
                                widthAuto
                            />
                            {strings.nrwEventDetailDataSourcesHeading}
                        </div>
                        <div>
                            {getNrwSortedForecastSources(event).map((forecastSource) => (
                                <NrwDataSource
                                    key={forecastSource.name}
                                    forecastSource={forecastSource}
                                    expanded={forecastSource.name === expandedForecastSourceName}
                                    onToggle={handleForecastSourceToggle}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <div className={styles.timestamps}>
                {resolveToString(
                    strings.nrwEventDetailTimestamps,
                    {
                        created: formatNrwEventDate(event.firstIssuedAt),
                        updated: formatNrwEventDate(event.lastUpdatedAt),
                    },
                )}
            </div>
        </div>
    );
}

export default NrwEventDetail;
