import { useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { GlassCard } from '../../shared/ui/GlassCard'
import { zakatInputsRepo } from '../../shared/db/repositories'
import { DEFAULT_ZAKAT_INPUTS } from '../../shared/db/types'
import type { ZakatInputs } from '../../shared/db/types'
import { calculateZakat } from './lib/calculateZakat'
import { fetchMetalPriceUSD } from './lib/metalPrice'
import './ZakatPage.css'

const priceFetchedFormatter = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })

function formatUSD(value: number): string {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })
}

export function ZakatPage() {
  const [inputs, setInputs] = useState<ZakatInputs>(DEFAULT_ZAKAT_INPUTS)
  const [loaded, setLoaded] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)

  useEffect(() => {
    void zakatInputsRepo.get().then((stored) => {
      setInputs(stored)
      setLoaded(true)
    })
  }, [])

  const update = (patch: Partial<ZakatInputs>) => {
    setInputs((current) => {
      const next = { ...current, ...patch }
      void zakatInputsRepo.set(next)
      return next
    })
  }

  const handleFetchPrices = async () => {
    setFetching(true)
    setFetchError(null)
    const [gold, silver] = await Promise.all([fetchMetalPriceUSD('XAU'), fetchMetalPriceUSD('XAG')])
    setFetching(false)

    if (gold === null && silver === null) {
      setFetchError('Could not fetch live prices right now. Enter them manually below, or try again later.')
      return
    }
    update({
      goldPriceUSD: gold ?? inputs.goldPriceUSD,
      silverPriceUSD: silver ?? inputs.silverPriceUSD,
      priceFetchedAt: Date.now(),
    })
  }

  const result = calculateZakat(inputs)

  if (!loaded) return null

  return (
    <section className="zakat-page">
      <h1>Zakat Calculator</h1>
      <p className="zakat-page__disclaimer">
        A general estimate to help you plan &mdash; not a fatwa. What counts as zakatable wealth and how debts are
        treated can vary by school of thought; consult a knowledgeable scholar for your specific situation.
      </p>

      <GlassCard as="section" className="zakat-page__section">
        <h2>Your Assets</h2>
        <label className="zakat-page__field">
          <span>Cash on hand &amp; savings</span>
          <input
            type="number"
            min={0}
            value={inputs.cashOnHand}
            onChange={(e) => update({ cashOnHand: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="zakat-page__field">
          <span>Gold (grams)</span>
          <input
            type="number"
            min={0}
            value={inputs.goldGrams}
            onChange={(e) => update({ goldGrams: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="zakat-page__field">
          <span>Silver (grams)</span>
          <input
            type="number"
            min={0}
            value={inputs.silverGrams}
            onChange={(e) => update({ silverGrams: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="zakat-page__field">
          <span>Business assets</span>
          <input
            type="number"
            min={0}
            value={inputs.businessAssets}
            onChange={(e) => update({ businessAssets: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="zakat-page__field">
          <span>Debts owed</span>
          <input
            type="number"
            min={0}
            value={inputs.debts}
            onChange={(e) => update({ debts: Number(e.target.value) || 0 })}
          />
        </label>
      </GlassCard>

      <GlassCard as="section" className="zakat-page__section">
        <h2>Nisab &amp; Prices</h2>
        <label className="zakat-page__field">
          <span>Nisab basis</span>
          <select
            value={inputs.nisabBasis}
            onChange={(e) => update({ nisabBasis: e.target.value as ZakatInputs['nisabBasis'] })}
          >
            <option value="silver">Silver (612.36g) &mdash; lower, more inclusive threshold</option>
            <option value="gold">Gold (87.48g) &mdash; traditional default</option>
          </select>
        </label>

        <button type="button" className="zakat-page__fetch-button" disabled={fetching} onClick={() => void handleFetchPrices()}>
          <RefreshCw size={16} aria-hidden="true" className={fetching ? 'zakat-page__fetch-icon--spinning' : ''} />
          {fetching ? 'Fetching live prices…' : 'Fetch live gold & silver prices'}
        </button>
        {fetchError && <p className="zakat-page__fetch-error">{fetchError}</p>}
        {inputs.priceFetchedAt && (
          <p className="zakat-page__price-meta">Last fetched {priceFetchedFormatter.format(inputs.priceFetchedAt)}</p>
        )}

        <label className="zakat-page__field">
          <span>Gold price (USD/gram)</span>
          <input
            type="number"
            min={0}
            step="any"
            value={inputs.goldPriceUSD ?? ''}
            placeholder="Enter manually if not fetched"
            onChange={(e) => update({ goldPriceUSD: e.target.value === '' ? null : Number(e.target.value) })}
          />
        </label>
        <label className="zakat-page__field">
          <span>Silver price (USD/gram)</span>
          <input
            type="number"
            min={0}
            step="any"
            value={inputs.silverPriceUSD ?? ''}
            placeholder="Enter manually if not fetched"
            onChange={(e) => update({ silverPriceUSD: e.target.value === '' ? null : Number(e.target.value) })}
          />
        </label>
      </GlassCard>

      <GlassCard glow={result.meetsNisab ? 'gold' : 'none'} className="zakat-page__result">
        <div className="zakat-page__result-row">
          <span>Zakatable wealth</span>
          <strong>{formatUSD(result.zakatableWealth)}</strong>
        </div>
        <div className="zakat-page__result-row">
          <span>Nisab threshold</span>
          <strong>{result.nisabValueUSD !== null ? formatUSD(result.nisabValueUSD) : 'Enter a price above'}</strong>
        </div>
        <div className="zakat-page__result-row zakat-page__result-row--due">
          <span>{result.meetsNisab ? 'Zakat due (2.5%)' : 'Zakat due'}</span>
          <strong>{formatUSD(result.dueAmount)}</strong>
        </div>
        {!result.meetsNisab && result.nisabValueUSD !== null && (
          <p className="zakat-page__result-note">Your wealth is below the nisab threshold &mdash; no zakat is due.</p>
        )}
      </GlassCard>
    </section>
  )
}
