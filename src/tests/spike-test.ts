import http from 'k6/http'
import { check, sleep } from 'k6'
import { Rate } from 'k6/metrics'
import { TestDataGenerator, UrlHelper } from '../utils/test-helpers'
import { TestResult } from '../types'

export const errorRate = new Rate('errors')

export const options = {
    thresholds: {
        http_req_duration: ['p(90)<2000'],
        http_reqs: ['rate>=250'],
        http_req_failed: ['rate<0.01'],
        errors: ['rate<0.01']
    },
    stages: [
        { duration: '10s', target: 60 },
        { duration: '12s', target: 180 },
        { duration: '10s', target: 290 },
        { duration: '20s', target: 290 },
        { duration: '18s', target: 270 },
        { duration: '8s', target: 90 },
        { duration: '2s', target: 0 }
    ],
    teardownTimeout: '30s'
}

class FlightBookingFlow {
    loadHomepage(): TestResult {
        const response = http.get(UrlHelper.getHomeUrl())
        const success = check(response, {
            'Homepage loaded successfully': (r: any) => r.status === 200,
            'Homepage contains expected content': (r: any) => r.body.includes('Welcome to the Simple Travel Agency!')
        })
        return {
            success,
            message: success ? 'Homepage loaded' : 'Failed to load homepage',
            responseTime: response.timings.duration
        }
    }

    searchFlights(): TestResult {
        const searchData = TestDataGenerator.getFlightSearchData()
        const response = http.post(UrlHelper.getReserveUrl(), {
            fromPort: searchData.fromPort,
            toPort: searchData.toPort
        })
        const success = check(response, {
            'Flight search successful': (r: any) => r.status === 200,
            'Flight results page loaded': (r: any) => r.body.includes('Flights from')
        })
        return {
            success,
            message: success ? `Flights found from ${searchData.fromPort} to ${searchData.toPort}` : 'Flight search failed',
            responseTime: response.timings.duration
        }
    }

    selectFlight(): TestResult {
        const response = http.post(UrlHelper.getPurchaseUrl(), { flight: '43' })
        const success = check(response, {
            'Flight selection successful': (r: any) => r.status === 200,
            'Purchase form loaded': (r: any) => r.body.includes('Your flight from')
        })
        return {
            success,
            message: success ? 'Flight selected' : 'Flight selection failed',
            responseTime: response.timings.duration
        }
    }

    completePurchase(): TestResult {
        const purchaseData = TestDataGenerator.getPurchaseData()
        const response = http.post(UrlHelper.getConfirmationUrl(), purchaseData)
        const success = check(response, {
            'Purchase completed successfully': (r: any) => r.status === 200,
            'Confirmation page loaded': (r: any) => r.body.includes('Thank you for your purchase'),
            'Purchase ID generated': (r: any) => r.body.includes('Id:')
        })
        return {
            success,
            message: success ? `Purchase completed for ${purchaseData.inputName}` : 'Purchase failed',
            responseTime: response.timings.duration
        }
    }

    executeFullFlow(): boolean {
        const steps = [
            { name: 'Homepage', action: () => this.loadHomepage() },
            { name: 'Search Flights', action: () => this.searchFlights() },
            { name: 'Select Flight', action: () => this.selectFlight() },
            { name: 'Complete Purchase', action: () => this.completePurchase() }
        ]

        for (const step of steps) {
            const result = step.action()
            errorRate.add(!result.success)
            if (!result.success) return false
            sleep(0.1)
        }
        return true
    }
}

export default function (): void {
    const flow = new FlightBookingFlow()
    flow.executeFullFlow()
}