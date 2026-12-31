import { useContext } from 'react';
import { LanguageContext } from '@ifrc-go/ui/contexts';
import { isNotDefined } from '@togglecorp/fujs';

import formatNrwApproximateExposure from '#nrw/utils/numbers';

const invalidText = '--';

interface Props {
    className?: string;
    value: number | undefined;
}

function NrwExposureOutput(props: Props) {
    const { className, value } = props;

    const { currentLanguage } = useContext(LanguageContext);

    return (
        <span className={className}>
            {isNotDefined(value)
                ? invalidText
                : formatNrwApproximateExposure(value, currentLanguage)}
        </span>
    );
}

export default NrwExposureOutput;
