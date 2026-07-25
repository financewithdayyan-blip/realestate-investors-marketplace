export type DealRating = 'Good Deal' | 'Fair Deal' | 'Poor Deal' | 'Not Enough Data';

export function rateDeal(
  price: number | null,
  arv: number | null,
  repairEstimate: number | null
): { rating: DealRating; equityPct: number | null; reason: string } {
  if (!arv) {
    return { rating: 'Not Enough Data', equityPct: null, reason: 'No ARV provided for this listing yet.' };
  }
  if (price == null) {
    return { rating: 'Not Enough Data', equityPct: null, reason: 'No bids yet to evaluate against ARV.' };
  }

  const repairs = repairEstimate ? Number(repairEstimate) : 0;
  const equityPct = ((Number(arv) - price - repairs) / Number(arv)) * 100;

  if (equityPct >= 25) {
    return { rating: 'Good Deal', equityPct, reason: 'Strong spread between all-in cost and ARV.' };
  }
  if (equityPct >= 10) {
    return { rating: 'Fair Deal', equityPct, reason: 'Moderate spread — margin for error is thinner.' };
  }
  return { rating: 'Poor Deal', equityPct, reason: 'Thin or negative spread between all-in cost and ARV.' };
}
