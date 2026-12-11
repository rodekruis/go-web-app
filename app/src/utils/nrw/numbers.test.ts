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
        [4, '< 10'],
        [9, '< 10'],
        [10, '10'],
        [12, '10'],
        [15, '20'],
        [19, '20'],
        [20, '20'],
        [56, '60'],
        [100, '100'],
        [297, '300'],
        [462, '460'],
        [953, '950'],
        [1000, '1K'],
        [4200, '4.2K'],
        [50362, '50K'],
        [225305, '230K'],
        [999999, '1M'],
        [1100000, '1.1M'],
        [1234567, '1.2M'],
        [79136946, '79M'],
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
        [5, 5],
        [56, 60],
        [100, 100],
        [462, 460],
        [1234567, 1200000],
    ])('rounds %d to %d', (value, expected) => {
        // Act
        const result = roundNrwExposure(value);

        // Assert
        expect(result).toBe(expected);
    });
});

describe('getNrwApproximateExposure', () => {
    test.each([
        [0, 0],
        [9, 0],
        [10, 10],
        [12, 10],
        [15, 20],
        [20, 20],
        [462, 460],
    ])('approximates %d as %d', (value, expected) => {
        // Act
        const result = getNrwApproximateExposure(value);

        // Assert
        expect(result).toBe(expected);
    });
});
