import {
    Button,
    Heading,
    InlineLayout,
    PageContainer,
} from '@ifrc-go/ui';
import { useTranslation } from '@ifrc-go/ui/hooks';

import i18n from './i18n.json';
import styles from './styles.module.css';

// FIXME: placeholder for the NRW navigation bar with the PDF export
function NrwHeader() {
    const strings = useTranslation(i18n);

    return (
        <header className={styles.nrwHeader}>
            <PageContainer contentClassName={styles.content}>
                <InlineLayout
                    after={(
                        <Button
                            name={undefined}
                            disabled
                        >
                            {strings.nrwHeaderExportLabel}
                        </Button>
                    )}
                >
                    <Heading level={3}>
                        {strings.nrwHeaderTitle}
                    </Heading>
                </InlineLayout>
            </PageContainer>
        </header>
    );
}

export default NrwHeader;
