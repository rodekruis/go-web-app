import { LanguageContext } from '@ifrc-go/ui/contexts';

import NationalRiskWatch from '../../NationalRiskWatch';
import {
    createBrowserNavigation,
    useBrowserNavigation,
} from '../../utils/browserNavigation';
import bundledLanguageContext from '../../utils/bundledLanguageContext';
import {
    appTitle,
    mapboxAccessToken,
    nrwApiEndpoint,
} from '../config';

import styles from './styles.module.css';

const browserNavigation = createBrowserNavigation();

function App() {
    const navigation = useBrowserNavigation(browserNavigation);

    return (
        <LanguageContext.Provider value={bundledLanguageContext}>
            <title>{appTitle}</title>
            <div className={styles.app}>
                <NationalRiskWatch
                    apiEndpoint={nrwApiEndpoint}
                    mapboxAccessToken={mapboxAccessToken}
                    navigation={navigation}
                    variant="page"
                />
            </div>
        </LanguageContext.Provider>
    );
}

export default App;
