// Tipos customizados para o projeto

export interface TestConfig {
    baseUrl: string;
    endpoints: {
        home: string;
        reserve: string;
        purchase: string;
        confirmation: string;
    };
}

export interface FlightSearchData {
    fromPort: string;
    toPort: string;
    [key: string]: string; // Index signature para compatibilidade com K6
}

export interface PurchaseData {
    inputName: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    cardType: 'visa' | 'amex' | 'dinersclub';
    creditCardNumber: string;
    creditCardMonth: string;
    creditCardYear: string;
    nameOnCard: string;
    [key: string]: string; // Index signature para compatibilidade com K6
}

export interface TestData {
    cities: string[];
    destinations: string[];
    firstNames: string[];
    lastNames: string[];
    creditCard: string;
    cardTypes: ('visa' | 'amex' | 'dinersclub')[];
}

export interface TestResult {
    success: boolean;
    message: string;
    responseTime?: number;
}

// Extensões para K6 Options
export interface K6Options {
    stages?: Array<{ duration: string; target: number }>;
    thresholds?: {
        [key: string]: string[];
    };
    vus?: number;
    duration?: string;
}