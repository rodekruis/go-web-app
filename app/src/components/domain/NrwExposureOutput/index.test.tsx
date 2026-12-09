import {
    render,
    screen,
} from '@testing-library/react';
import {
    describe,
    expect,
    test,
} from 'vitest';

import NrwExposureOutput from '.';

describe('NrwExposureOutput', () => {
    test('shows a small exposure as an approximate', () => {
        // Arrange
        const value = 0;

        // Act
        render(<NrwExposureOutput value={value} />);

        // Assert
        expect(screen.getByText('< 10')).toBeInTheDocument();
    });

    test('shows an unknown exposure as a placeholder', () => {
        // Arrange
        const value = undefined;

        // Act
        render(<NrwExposureOutput value={value} />);

        // Assert
        expect(screen.getByText('--')).toBeInTheDocument();
    });
});
