import { expect, test } from 'vitest'
import { sourcesOf } from '../vite.config.ts'

test('the page may connect to the API and the hosts beside it only', () => {
    expect(sourcesOf('https://api.traderspost.io')).toBe(
        'https://api.traderspost.io wss://api.traderspost.io https://*.traderspost.io wss://*.traderspost.io',
    )
    expect(sourcesOf('http://127.0.0.1:8903')).toBe(
        'http://127.0.0.1:8903 ws://127.0.0.1:8903',
    )
    // Never a whole top-level domain.
    expect(sourcesOf('https://example.com')).toBe(
        'https://example.com wss://example.com',
    )
})
