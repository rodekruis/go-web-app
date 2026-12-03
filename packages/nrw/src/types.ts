// How the current search was reached: 'pop' when a link was opened or the
// browser back or forward button was used, as react-router's navigation type.
export type NrwNavigationType = 'pop' | 'push' | 'replace';

// The URL state the risk watch keeps its view in, supplied by the host so the
// package does not depend on a router.
export interface NrwNavigation {
    search: string;
    type: NrwNavigationType;
    navigate: (search: string, options: { replace: boolean }) => void;
}

export interface NrwEvent {
    id: number;
    name: string;
}
