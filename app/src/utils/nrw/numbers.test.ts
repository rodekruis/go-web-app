import {
    describe,
    expect,
    test,
} from 'vitest';

import formatNrwApproximateExposure, {
    getNrwApproximateExposure,
    roundNrwExposure,
} from './numbers';

describe('formatNrwApproximateExposure', () => {
    test.each([
        [0, '< 10'],
        [9, '< 10'],
        [10, '10'],
        [12, '10'],
        [56, '60'],
        [123, '120'],
        [1234, '1.2K'],
        [9999, '10K'],
        [12345, '12.3K'],
        [123456, '123K'],
        [1234567, '1.23M'],
    ])('formats %d as %s', (value, expected) => {
        // Arrange
        const language = 'en';

        // Act
        const result = formatNrwApproximateExposure(value, language);

        // Assert
        expect(result).toBe(expected);
    });
});

describe('roundNrwExposure', () => {
    test.each([
        [12, 10],
        [123, 120],
        [12345, 12300],
    ])('rounds %d to %d', (value, expected) => {
        // Act
        const result = roundNrwExposure(value);

        // Assert
        expect(result).toBe(expected);
    });
});

describe('getNrwApproximateExposure', () => {
    test.each([
        [9, 0],
        [10, 10],
        [123, 120],
    ])('approximates %d as %d', (value, expected) => {
        // Act
        const result = getNrwApproximateExposure(value);

        // Assert
        expect(result).toBe(expected);
    });
});
