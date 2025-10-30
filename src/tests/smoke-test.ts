import http from 'k6/http';
import { check, sleep } from 'k6';
import { UrlHelper, TestDataGenerator } from '../utils/test-helpers';
import { K6Options } from '../types';

// Configuração para teste de fumaça (poucos usuários, validação básica)
export const options: K6Options = {
    vus: 1, // 1 usuário virtual
    duration: '30s', // 30 segundos
    thresholds: {
        'http_req_duration': ['p(95)<3000'], // 95% das requisições em menos de 3s
        'http_req_failed': ['rate<0.1'], // Menos de 10% de falha
    },
};

export default function (): void {
    console.log('🔍 Executando Smoke Test...');

    // 1. Verificar se a página inicial carrega
    let response = http.get(UrlHelper.getHomeUrl());

    check(response, {
        'Homepage is accessible': (r: any) => r.status === 200,
        'Homepage has correct title': (r: any) => r.body.includes('Welcome to the Simple Travel Agency'),
    });

    sleep(1);

    // 2. Testar busca de voos
    const searchData = TestDataGenerator.getFlightSearchData();
    response = http.post(UrlHelper.getReserveUrl(), {
        fromPort: searchData.fromPort,
        toPort: searchData.toPort
    });

    check(response, {
        'Flight search works': (r: any) => r.status === 200,
        'Results page loads': (r: any) => r.body.includes('Flights from'),
    });

    sleep(1);

    // 3. Testar seleção de voo
    response = http.post(UrlHelper.getPurchaseUrl(), {
        flight: '43'
    });

    check(response, {
        'Flight selection works': (r: any) => r.status === 200,
        'Purchase form accessible': (r: any) => r.body.includes('Your flight from'),
    });

    sleep(1);

    // 4. Testar finalização de compra
    const purchaseData = TestDataGenerator.getPurchaseData();
    response = http.post(UrlHelper.getConfirmationUrl(), purchaseData);

    const purchaseSuccess = check(response, {
        'Purchase completes successfully': (r: any) => r.status === 200,
        'Confirmation page shows': (r: any) => r.body.includes('Thank you for your purchase'),
    });

    if (purchaseSuccess) {
        console.log('✅ Smoke Test: Fluxo completo funcionando');
    } else {
        console.log('❌ Smoke Test: Problema no fluxo');
    }

    sleep(2);
}

export function setup(): void {
    console.log('🔥 [TypeScript] Iniciando Smoke Test para validação básica');
}

export function teardown(): void {
    console.log('🔥 [TypeScript] Smoke Test finalizado');
}