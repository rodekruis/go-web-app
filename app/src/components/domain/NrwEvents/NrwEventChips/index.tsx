import {
    Chip,
    InfoPopup,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { resolveToString } from '@ifrc-go/ui/utils';
import {
    _cs,
    isDefined,
} from '@togglecorp/fujs';

import { alertClassNames } from '#utils/nrw/colors';
import {
    formatNrwEventDate,
    formatNrwEventShortDate,
    hasNrwEventReachedTrigger,
} from '#utils/nrw/events';
import { type NrwEvent } from '#views/CountryProfileNationalRiskWatch/types';

import i18n from './i18n.json';
import styles from './styles.module.css';

// Pick NrwEvent props used in the NrwEventChips component
type NrwEventChipsEvent = Pick<
    NrwEvent,
    'alertClass' | 'eventStatus' | 'startAt' | 'reachesTriggerAt'
>;

interface Props {
    className?: string;
    event: NrwEventChipsEvent;
}

function NrwEventChips(props: Props) {
    const { className, event } = props;

    const strings = useTranslation(i18n);

    const alertClassLabels: Record<NrwEvent['alertClass'], string> = {
        low: strings.nrwEventChipsAlertClassLow,
        medium: strings.nrwEventChipsAlertClassMedium,
        high: strings.nrwEventChipsAlertClassHigh,
    };

    const statusLabels: Record<NrwEvent['eventStatus'], string> = {
        imminent: resolveToString(
            strings.nrwEventChipsStatusImminent,
            { date: formatNrwEventDate(event.startAt) },
        ),
        ongoing: resolveToString(
            strings.nrwEventChipsStatusOngoing,
            { date: formatNrwEventShortDate(event.startAt) },
        ),
        ended: strings.nrwEventChipsStatusEnded,
    };

    const alertClassLabel = (
        <span className={styles.alertClassLabel}>
            <span className={styles.alertClassDot} />
            {alertClassLabels[event.alertClass]}
        </span>
    );

    const eventStatusLabel = (
        <span className={styles.eventStatusLabel}>
            {statusLabels[event.eventStatus]}
            {event.eventStatus === 'ended' && (
                <InfoPopup
                    className={styles.eventStatusIcon}
                    description={strings.nrwEventChipsStatusEndedDescription}
                />
            )}
        </span>
    );

    function getTriggerLabel(reachesTriggerAt: string): string {
        return hasNrwEventReachedTrigger({ reachesTriggerAt }, new Date())
            ? strings.nrwEventChipsTriggerReached
            : resolveToString(
                strings.nrwEventChipsTriggerUpcoming,
                { date: formatNrwEventDate(reachesTriggerAt) },
            );
    }

    return (
        <div className={_cs(styles.nrwEventChips, className)}>
            <Chip
                className={_cs(
                    styles.chip,
                    styles.alertClassChip,
                    alertClassNames[event.alertClass],
                )}
                name="alertClass"
                label={alertClassLabel}
            />
            <Chip
                className={_cs(
                    styles.chip,
                    event.eventStatus === 'ended'
                        ? styles.endedChip
                        : styles.timeChip,
                )}
                name="eventStatus"
                label={eventStatusLabel}
            />
            {isDefined(event.reachesTriggerAt) && (
                <Chip
                    className={_cs(styles.chip, styles.triggerChip)}
                    name="trigger"
                    label={getTriggerLabel(event.reachesTriggerAt)}
                />
            )}
        </div>
    );
}

export default NrwEventChips;
