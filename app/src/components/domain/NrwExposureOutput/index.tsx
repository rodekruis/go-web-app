import { isNotDefined } from '@togglecorp/fujs';

import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import formatNrwApproximateExposure from '#utils/nrw/numbers';

const invalidText = '--';

interface Props {
    className?: string;
    // Leave undefined for an unknown exposure
    value: number | undefined;
}

// The exposure of an exposed admin area, as an approximate.
function NrwExposureOutput(props: Props) {
    const { className, value } = props;

    const currentLanguage = useCurrentLanguage();

    return (
        <span className={className}>
            {isNotDefined(value)
                ? invalidText
                : formatNrwApproximateExposure(value, currentLanguage)}
        </span>
    );
}

export default NrwExposureOutput;
