import { isNotDefined } from '@togglecorp/fujs';

import useCurrentLanguage from '#hooks/domain/useCurrentLanguage';
import formatNrwApproximateExposure from '#utils/nrw/numbers';

const invalidText = '--';

interface Props {
    className?: string;
    value: number | undefined;
}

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
