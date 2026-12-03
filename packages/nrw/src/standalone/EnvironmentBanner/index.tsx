import { environment } from '../config';

import styles from './styles.module.css';

// NOTE: The standalone app is English only.
const environmentTexts: Partial<Record<typeof environment, string>> = {
    development: 'Development Site',
    staging: 'Staging Site',
    testing: 'Testing Site',
};

function EnvironmentBanner() {
    if (environment === 'production') {
        return null;
    }

    return (
        <div className={styles.environmentBanner}>
            {environmentTexts[environment] ?? environment}
        </div>
    );
}

export default EnvironmentBanner;
