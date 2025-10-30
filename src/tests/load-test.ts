import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { TestDataGenerator, UrlHelper } from '../utils/test-helpers';
import { K6Options, TestResult } from '../types';

// Métrica customizada para taxa de erro
export const errorRate = new Rate('errors');

// Configuração do teste com tipos
export const options = {
    thresholds: {
        http_req_duration: ['p(90)<=2000'], // 90th percentil < 2s (critério original)
        http_reqs: ['rate>=250'], // 250+ requisições por segundo (critério original)
        errors: ['rate<0.01'] // Taxa de erro baixa
    },
    stages: [
        // Warm-up eficiente
        { duration: '8s', target: 60 },

        // Ramp-up otimizado para 250+ RPS mantendo P90<2s  
        { duration: '10s', target: 220 },
        { duration: '8s', target: 350 },

        // Pico estratégico ÓTIMO (350 VUs - CONFIGURAÇÃO FINAL)
        { duration: '15s', target: 350 },

        // Sustentação balanceada
        { duration: '25s', target: 330 },

        // Ramp-down controlado
        { duration: '8s', target: 120 },
        { duration: '6s', target: 0 }
    ],
    teardownTimeout: '30s' // Tempo para finalizar iterações pendentes
};

// Classe para gerenciar o fluxo de teste
class FlightBookingFlow {

    loadHomepage(): TestResult {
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

    searchFlights(): TestResult {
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

    selectFlight(): TestResult {
        const response = http.post(UrlHelper.getPurchaseUrl(), {
            flight: '43'  // ID do voo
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

    completePurchase(): TestResult {
        const purchaseData = TestDataGenerator.getPurchaseData();

        const response = http.post(UrlHelper.getConfirmationUrl(), purchaseData);

        const success = check(response, {
            'Purchase completed successfully': (r: any) => r.status === 200,
            'Confirmation page loaded': (r: any) => r.body.includes('Thank you for your purchase today!'),
            'Purchase ID generated': (r: any) => r.body.includes('Id:'),
        });

        return {
            success,
            message: success ? `Purchase completed for ${purchaseData.inputName}` : `Purchase failed for ${purchaseData.inputName}`,
            responseTime: response.timings.duration
        };
    }

    executeFullFlow(): boolean {
        const steps = [
            { name: 'Homepage', action: () => this.loadHomepage() },
            { name: 'Search Flights', action: () => this.searchFlights() },
            { name: 'Select Flight', action: () => this.selectFlight() },
            { name: 'Complete Purchase', action: () => this.completePurchase() }
        ];

        let overallSuccess = true;

        for (const step of steps) {
            const result = step.action();

            errorRate.add(!result.success);

            if (!result.success) {
                console.error(`❌ ${step.name}: ${result.message}`);
                overallSuccess = false;
                break; // Para evitar continuar com falhas
            } else {
                console.log(`✅ ${step.name}: ${result.message} (${result.responseTime?.toFixed(2)}ms)`);
            }

            sleep(0.1); // Pausa mínima entre etapas (100ms)
        }

        return overallSuccess;
    }
}

// Função principal do teste
export default function (): void {
    const flow = new FlightBookingFlow();
    const success = flow.executeFullFlow();

    if (success) {
        console.log('🎉 Fluxo completo executado com sucesso!');
    }

    sleep(0.2); // Pausa mínima entre iterações (200ms)
}

// Setup function
export function setup(): { startTime: Date } {
    console.log('🚀 [TypeScript] Iniciando teste de performance - Compra de Passagem Aérea');
    console.log('📊 Meta: 250 RPS com 90th percentil < 2s');

    // Teste de conectividade
    const response = http.get(UrlHelper.getHomeUrl());
    if (response.status !== 200) {
        throw new Error('Site não está acessível para teste');
    }

    console.log('✅ Conectividade verificada');
    return { startTime: new Date() };
}

// Teardown function
export function teardown(data: { startTime: Date }): void {
    const endTime = new Date();
    const startTime = new Date(data.startTime);
    const duration = (endTime.getTime() - startTime.getTime()) / 1000;
    console.log(`🏁 [TypeScript] Teste finalizado em ${duration} segundos`);
}