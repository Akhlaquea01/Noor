const TROY_OUNCE_IN_GRAMS = 31.1034768
const FETCH_TIMEOUT_MS = 8000

interface GoldApiResponse {
  price: number
}

function isGoldApiResponse(data: unknown): data is GoldApiResponse {
  return !!data && typeof data === 'object' && typeof (data as GoldApiResponse).price === 'number'
}

// Live spot price per gram in USD, or null on ANY failure (network error,
// timeout, non-2xx, CORS failure, unexpected shape) — this never throws, so
// callers can always fall back to the last-known cached price or manual
// entry rather than needing their own try/catch around every call site.
// gold-api.com is free, keyless, and CORS-open (verified directly — see
// Access-Control-Allow-Origin: * on its response) but is still just one
// vendor with no uptime guarantee, hence the defensive shape here.
export async function fetchMetalPriceUSD(symbol: 'XAU' | 'XAG'): Promise<number | null> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const res = await fetch(`https://api.gold-api.com/price/${symbol}`, { signal: controller.signal })
    if (!res.ok) return null
    const data: unknown = await res.json()
    if (!isGoldApiResponse(data)) return null
    return data.price / TROY_OUNCE_IN_GRAMS
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}
