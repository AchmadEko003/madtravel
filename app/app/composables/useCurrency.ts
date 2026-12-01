export type CurrencyCode = 'IDR' | 'USD' | 'SGD' | 'MYR'

const currencyRates: Record<CurrencyCode, { rate: number; symbol: string; locale: string; decimals: number }> = {
  IDR: { rate: 1, symbol: 'Rp ', locale: 'id-ID', decimals: 0 },
  USD: { rate: 1 / 16000, symbol: '$', locale: 'en-US', decimals: 0 },
  SGD: { rate: 1 / 11800, symbol: 'S$', locale: 'en-SG', decimals: 0 },
  MYR: { rate: 1 / 3600, symbol: 'RM ', locale: 'ms-MY', decimals: 0 }
}

export function useCurrency() {
  const currency = useState<CurrencyCode>('madtravel-currency', () => 'IDR')

  function formatMoney(idrAmount: number): string {
    const cfg = currencyRates[currency.value] || currencyRates.IDR
    const converted = Math.round(idrAmount * cfg.rate)
    return cfg.symbol + new Intl.NumberFormat(cfg.locale, {
      maximumFractionDigits: cfg.decimals
    }).format(converted)
  }

  return {
    currency,
    formatMoney
  }
}
