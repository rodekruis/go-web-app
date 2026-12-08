import {
    type RefObject,
    useCallback,
    useContext,
    useMemo,
} from 'react';
import { faChevronLeft } from '@fortawesome/pro-regular-svg-icons';
import { faCircleCheck } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    Container,
    List,
    NumberOutput,
    RawButton,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import {
    _cs,
    isDefined,
    isNotDefined,
} from '@togglecorp/fujs';

import NrwEventsContext from '#views/CountryProfileNationalRiskWatch/contexts/NrwEventsContext';
import { type NrwEvent } from '#views/CountryProfileNationalRiskWatch/types';

import NrwEventCard from './NrwEventCard';

import i18n from './i18n.json';
import styles from './styles.module.css';

const eventKeySelector = (event: NrwEvent) => event.eventId;

interface Props {
    className?: string;
    elementRef?: RefObject<HTMLDivElement | null>;
}

function NrwEvents(props: Props) {
    const { className, elementRef } = props;

    const {
        events,
        pending,
        errored,
        selectedEvent,
        hoveredEventId,
        onEventSelect,
        onEventHoverChange,
    } = useContext(NrwEventsContext);

    const strings = useTranslation(i18n);

    const visibleEvents = useMemo(
        () => (isDefined(selectedEvent) ? [selectedEvent] : events),
        [selectedEvent, events],
    );

    const handleShowAllEvents = useCallback(
        () => {
            onEventSelect(undefined);
        },
        [onEventSelect],
    );

    const rendererParams = useCallback(
        (_: NrwEvent['eventId'], event: NrwEvent) => ({
            event,
            expanded: event.eventId === selectedEvent?.eventId,
            hovered: event.eventId === hoveredEventId,
            onSelect: onEventSelect,
            onHoverChange: onEventHoverChange,
        }),
        [selectedEvent, hoveredEventId, onEventSelect, onEventHoverChange],
    );

    const noEvents = isNotDefined(events) || events.length === 0;
    const showEmptyState = noEvents && !pending && !errored;

    const headingContent = (
        <>
            <span className={styles.headingLabel}>
                {isDefined(selectedEvent)
                    ? strings.nrwEventsAllEvents
                    : strings.nrwEventsHeading}
            </span>
            {!noEvents && (
                <NumberOutput
                    className={styles.eventCount}
                    value={events.length}
                />
            )}
        </>
    );

    const heading = isDefined(selectedEvent) ? (
        <RawButton
            className={styles.heading}
            name={undefined}
            onClick={handleShowAllEvents}
        >
            <FontAwesomeIcon className={styles.backIcon} icon={faChevronLeft} />
            {headingContent}
        </RawButton>
    ) : (
        <div className={styles.heading}>
            {headingContent}
        </div>
    );

    return (
        <Container
            className={_cs(styles.nrwEvents, className)}
            elementRef={elementRef}
            heading={heading}
            headingLevel={4}
            withPadding
            withBackground
            withShadow
            withContentOverflow
            spacing="md"
            withoutSpacingOpticalCorrection
        >
            {showEmptyState ? (
                <div
                    className={styles.emptyState}
                    role="status"
                    aria-label={strings.nrwEventsEmptyTitle}
                >
                    <div className={styles.emptyIconCircle}>
                        <FontAwesomeIcon
                            className={styles.emptyIcon}
                            icon={faCircleCheck}
                        />
                    </div>
                    <h5 className={styles.emptyTitle}>
                        {strings.nrwEventsEmptyTitle}
                    </h5>
                    <div className={styles.emptyDescription}>
                        {strings.nrwEventsEmptyDescription}
                    </div>
                </div>
            ) : (
                <List
                    className={styles.eventList}
                    data={visibleEvents}
                    keySelector={eventKeySelector}
                    renderer={NrwEventCard}
                    rendererParams={rendererParams}
                    pending={pending}
                    errored={errored}
                    filtered={false}
                    errorMessage={strings.nrwEventsErrorMessage}
                    pendingMessage={strings.nrwEventsPendingMessage}
                    compact
                />
            )}
        </Container>
    );
}

export default NrwEvents;
