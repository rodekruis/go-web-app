import {
    act,
    renderHook,
} from '@testing-library/react';
import {
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import {
    createBrowserNavigation,
    useBrowserNavigation,
} from './browserNavigation';

function renderBrowserNavigation(url: string) {
    window.history.replaceState(null, '', url);
    const browserNavigation = createBrowserNavigation();
    return renderHook(() => useBrowserNavigation(browserNavigation));
}

describe('useBrowserNavigation', () => {
    test('counts the first location as a history navigation', () => {
        // Act
        const { result } = renderBrowserNavigation('/?event=1');

        // Assert
        expect(result.current.search).toBe('?event=1');
        expect(result.current.type).toBe('pop');
    });

    test('pushes or replaces the search and keeps the path', () => {
        // Arrange
        const { result } = renderBrowserNavigation('/risk-watch?event=1');

        // Act
        act(() => {
            result.current.navigate('?event=2', { replace: false });
        });

        // Assert
        expect(window.location.pathname).toBe('/risk-watch');
        expect(result.current.search).toBe('?event=2');
        expect(result.current.type).toBe('push');

        // Act
        act(() => {
            result.current.navigate('?event=3', { replace: true });
        });

        // Assert
        expect(result.current.search).toBe('?event=3');
        expect(result.current.type).toBe('replace');
    });

    test('follows the browser back button', () => {
        // Arrange
        const { result } = renderBrowserNavigation('/?event=1');
        act(() => {
            result.current.navigate('?event=2', { replace: false });
        });

        // Act
        act(() => {
            window.history.back();
        });

        // Assert
        return vi.waitFor(() => {
            expect(result.current.search).toBe('?event=1');
            expect(result.current.type).toBe('pop');
        });
    });
});
