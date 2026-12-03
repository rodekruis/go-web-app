import {
    Button,
    Container,
    ListView,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';
import { isDefined } from '@togglecorp/fujs';

import { type NrwEvent } from '../../types';

import i18n from './i18n.json';

interface Props {
    events: NrwEvent[];
    selectedEventId: NrwEvent['id'] | undefined;
    onEventSelect: (eventId: NrwEvent['id'] | undefined) => void;
}

// FIXME: placeholder for the event cards
function NrwEventsPlaceholder(props: Props) {
    const {
        events,
        selectedEventId,
        onEventSelect,
    } = props;

    const strings = useTranslation(i18n);

    return (
        <Container
            heading={strings.nrwEventsPlaceholderHeading}
            withHeaderBorder
            footerActions={isDefined(selectedEventId) && (
                <Button
                    name={undefined}
                    onClick={onEventSelect}
                    styleVariant="transparent"
                >
                    {strings.nrwEventsPlaceholderClearSelection}
                </Button>
            )}
        >
            <ListView layout="block">
                {events.map((event) => (
                    <Button
                        key={event.id}
                        name={event.id}
                        onClick={onEventSelect}
                        styleVariant={event.id === selectedEventId ? 'filled' : 'outline'}
                    >
                        {event.name}
                    </Button>
                ))}
            </ListView>
        </Container>
    );
}

export default NrwEventsPlaceholder;
