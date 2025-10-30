import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { TestDataGenerator, UrlHelper } from '../utils/test-helpers';
import { K6Options } from '../types';

export const errorRate = new Rate('errors');

// Configuração para teste de pico - simula picos súbitos mantendo critérios de aceitação
export const options = {
    thresholds: {
        http_req_duration: ['p(90)<2000'], // Mesmo critério: P90 < 2s
        http_reqs: ['rate>=250'], // Mesmo critério: 250+ RPS  
        errors: ['rate<0.01'] // Taxa de erro baixa
    },
    stages: [
        { duration: '10s', target: 50 },   // Baseline baixo
        { duration: '5s', target: 800 },   // Pico súbito
        { duration: '20s', target: 800 },  // Sustentação do pico
        { duration: '5s', target: 200 },   // Queda rápida
        { duration: '10s', target: 200 },  // Estabilização
        { duration: '10s', target: 0 }     // Finalização
    ],
    teardownTimeout: '30s'
};

export default function (): void {
    const flow = new FlightBookingFlow();

    // Durante pico, executamos o fluxo completo para validar os critérios
    try {
        // 1. Homepage
        let result = flow.loadHomepage();
        if (!result.success) {
            errorRate.add(true);
            return;
        }
        console.log(`✅ Homepage: ${result.message} (${result.responseTime.toFixed(2)}ms)`);

        sleep(0.1);

        // 2. Buscar voos
        result = flow.searchFlights();
        if (!result.success) {
            errorRate.add(true);
            return;
        }
        console.log(`✅ Search Flights: ${result.message} (${result.responseTime.toFixed(2)}ms)`);

        sleep(0.1);

        // 3. Selecionar voo
        result = flow.selectFlight();
        if (!result.success) {
            errorRate.add(true);
            return;
        }
        console.log(`✅ Select Flight: ${result.message} (${result.responseTime.toFixed(2)}ms)`);

        sleep(0.1);

        // 4. Completar compra
        result = flow.completePurchase();
        if (!result.success) {
            errorRate.add(true);
            return;
        }
        console.log(`✅ Complete Purchase: ${result.message} (${result.responseTime.toFixed(2)}ms)`);

        console.log('🎉 Fluxo completo executado com sucesso durante pico!');

    } catch (error) {
        errorRate.add(true);
        console.log(`❌ Erro durante pico: ${error}`);
    }

    sleep(0.2);
}

// Classe para gerenciar o fluxo de teste (mesma do load-test)
class FlightBookingFlow {
    loadHomepage() {
        const response = http.get(UrlHelper.getHomeUrl());
        const success = check(response, {
            'Homepage loaded successfully': (r: any) => r.status === 200,
            'Homepage contains expected content': (r: any) => r.body.includes('Welcome to the Simple Travel Agency!'),
        });
        return {
            success,
            message: success ? 'Homepage loaded' : 'Failed to load homepage',
            responseTime: response.timings.duration
        };
    }

    searchFlights() {
        const searchData = TestDataGenerator.getFlightSearchData();
        const response = http.post(UrlHelper.getReserveUrl(), {
            fromPort: searchData.fromPort,
            toPort: searchData.toPort
        });
        const success = check(response, {
            'Flight search successful': (r: any) => r.status === 200,
            'Flight results page loaded': (r: any) => r.body.includes('Flights from'),
        });
        return {
            success,
            message: success ? `Flights found from ${searchData.fromPort} to ${searchData.toPort}` : 'Flight search failed',
            responseTime: response.timings.duration
        };
    }

    selectFlight() {
        const response = http.post(UrlHelper.getPurchaseUrl(), {
            flight: '43'
        });
        const success = check(response, {
            'Flight selection successful': (r: any) => r.status === 200,
            'Purchase form loaded': (r: any) => r.body.includes('Your flight from'),
        });
        return {
            success,
            message: success ? 'Flight selected' : 'Flight selection failed',
            responseTime: response.timings.duration
        };
    }

    completePurchase() {
        const purchaseData = TestDataGenerator.getPurchaseData();
        const response = http.post(UrlHelper.getConfirmationUrl(), purchaseData);
        const success = check(response, {
            'Purchase completed successfully': (r: any) => r.status === 200,
            'Confirmation page loaded': (r: any) => r.body.includes('Thank you for your purchase'),
            'Purchase ID generated': (r: any) => r.body.includes('Id:'),
        });
        return {
            success,
            message: success ? `Purchase completed for ${purchaseData.inputName}` : 'Purchase failed',
            responseTime: response.timings.duration
        };
    }
}

export function setup(): void {
    console.log('🌋 [TypeScript] Iniciando Spike Test - Testando picos de tráfego');
    console.log('⚡ Pico: 500 usuários simultâneos');
}

export function teardown(): void {
    console.log('🌋 [TypeScript] Spike Test finalizado');
}