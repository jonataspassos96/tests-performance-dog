import { TestData, FlightSearchData, PurchaseData, TestConfig } from '../types';

// Configuração de teste
export const testConfig: TestConfig = {
    baseUrl: 'https://www.blazedemo.com',
    endpoints: {
        home: '/',
        reserve: '/reserve.php',
        purchase: '/purchase.php',
        confirmation: '/confirmation.php'
    }
};

// Dados para testes
export const testData: TestData = {
    cities: ['Boston', 'New York', 'Philadelphia', 'Portland'],
    destinations: ['Buenos Aires', 'Rome', 'London', 'Berlin', 'Cairo', 'Dublin'],
    firstNames: ['João', 'Maria', 'Pedro', 'Ana', 'Carlos', 'Luiza'],
    lastNames: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Costa', 'Lima'],
    creditCard: '4111111111111111', // Número de teste válido
    cardTypes: ['visa', 'amex', 'dinersclub']
};

// Funções utilitárias
export class TestDataGenerator {
    static getRandomCity(): string {
        return testData.cities[Math.floor(Math.random() * testData.cities.length)];
    }

    static getRandomDestination(): string {
        return testData.destinations[Math.floor(Math.random() * testData.destinations.length)];
    }

    static getRandomName(): string {
        const firstName = testData.firstNames[Math.floor(Math.random() * testData.firstNames.length)];
        const lastName = testData.lastNames[Math.floor(Math.random() * testData.lastNames.length)];
        return `${firstName} ${lastName}`;
    }

    static getFlightSearchData(): FlightSearchData {
        return {
            fromPort: this.getRandomCity(),
            toPort: this.getRandomDestination()
        };
    }

    static getPurchaseData(): PurchaseData {
        const name = this.getRandomName();
        return {
            inputName: name,
            address: `Rua Exemplo, ${Math.floor(Math.random() * 1000)}`,
            city: 'São Paulo',
            state: 'SP',
            zipCode: `${Math.floor(Math.random() * 90000) + 10000}-000`,
            cardType: testData.cardTypes[Math.floor(Math.random() * testData.cardTypes.length)],
            creditCardNumber: testData.creditCard,
            creditCardMonth: '12',
            creditCardYear: '2026',
            nameOnCard: name
        };
    }
}

// Helper para URLs
export class UrlHelper {
    static getFullUrl(endpoint: string): string {
        return testConfig.baseUrl + endpoint;
    }

    static getHomeUrl(): string {
        return this.getFullUrl(testConfig.endpoints.home);
    }

    static getReserveUrl(): string {
        return this.getFullUrl(testConfig.endpoints.reserve);
    }

    static getPurchaseUrl(): string {
        return this.getFullUrl(testConfig.endpoints.purchase);
    }

    static getConfirmationUrl(): string {
        return this.getFullUrl(testConfig.endpoints.confirmation);
    }
}