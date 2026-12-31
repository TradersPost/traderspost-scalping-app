// More indicators for the chart, from `@traderspost/indicators`: the expected move of the day from the VIX or the VXN, the term structure
// of the VIX, and In Play. Each is one more entry in the list of indicators, and nothing of them is on a chart until a person adds it.

import { Indicators } from '@traderspost/indicators/vela'

/**
 * Vela has to know them before a chart is built, so that a chart that had one gets it back. The closes of Cboe that two of them need come
 * from this app's own address (see `vite.config.ts`), and are only asked for when a chart shows one of the two.
 */
export const indicators = new Indicators()
