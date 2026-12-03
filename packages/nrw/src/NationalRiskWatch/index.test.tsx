import {
    render,
    screen,
} from '@testing-library/react';
import {
    describe,
    expect,
    test,
    vi,
} from 'vitest';

import { type NrwNavigation } from '../types';
import TestProviders from '../utils/testing/TestProviders';
import NationalRiskWatch from './index';

function renderNationalRiskWatch(search: string, countries?: string[]) {
    const navigation: NrwNavigation = {
        search,
        type: 'pop',
        navigate: vi.fn(),
    };

    render(
        <NationalRiskWatch
            apiEndpoint="https://nrw.example.org/api/"
            mapboxAccessToken="token"
            navigation={navigation}
            countries={countries}
        />,
        { wrapper: TestProviders },
    );

    return navigation;
}

describe('NationalRiskWatch', () => {
    test('shows the countries of the url without countries from the host', () => {
        // Act
        renderNationalRiskWatch('?countries=mwi,KEN,XX');

        // Assert
        expect(screen.getByText('MWI, KEN')).toBeInTheDocument();
    });

    test('shows the countries of the host over the url', () => {
        // Act
        renderNationalRiskWatch('?countries=KEN', ['MWI']);

        // Assert
        expect(screen.getByText('MWI')).toBeInTheDocument();
    });

    test('selecting an event adds it to the url and keeps the other parameters', () => {
        // Arrange
        const navigation = renderNationalRiskWatch('?countries=MWI');

        // Act
        screen.getByRole('button', { name: 'Flood forecast, Central Region' }).click();

        // Assert
        expect(navigation.navigate).toHaveBeenCalledExactlyOnceWith(
            '?countries=MWI&event=2',
            { replace: false },
        );
    });

    test('shows the event selected in the url', () => {
        // Act
        renderNationalRiskWatch('?event=3');

        // Assert
        expect(screen.getAllByText('Flood forecast, Northern Region')).toHaveLength(2);
    });
});
