import {
    Component,
    type ReactNode,
} from 'react';
import {
    Button,
    Message,
} from '@ifrc-go/ui';

import styles from './styles.module.css';

interface Props {
    children: ReactNode;
}

interface State {
    error: Error | undefined;
}

function handleReloadClick() {
    window.location.reload();
}

// NOTE: The standalone app is English only.
class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { error: undefined };
    }

    static getDerivedStateFromError(error: Error): State {
        return { error };
    }

    render() {
        const { children } = this.props;
        const { error } = this.state;

        if (!error) {
            return children;
        }

        return (
            <div
                className={styles.errorBoundary}
                role="alert"
            >
                <Message
                    variant="error"
                    title="Oops! Looks like we ran into some issue!"
                    description={error.message}
                    actions={(
                        <Button
                            name={undefined}
                            onClick={handleReloadClick}
                        >
                            Reload
                        </Button>
                    )}
                />
            </div>
        );
    }
}

export default ErrorBoundary;
