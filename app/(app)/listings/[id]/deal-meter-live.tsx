'use client';

import DealMeter from './deal-meter';
import { useAuction } from './auction-context';

export default function DealMeterLive({
  arv,
  repairEstimate,
}: {
  arv: number | null;
  repairEstimate: number | null;
}) {
  const { highestBid } = useAuction();
  return <DealMeter price={highestBid} arv={arv} repairEstimate={repairEstimate} />;
}
