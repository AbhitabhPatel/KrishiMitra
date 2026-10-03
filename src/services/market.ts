import { MandiPriceItem } from '../types';
import { MANDI_PRICES } from '../constants/cropsData';


export interface MandiPriceRecord {
  id: string;
  cropId: string | null;
  cropName: string;
  marketName: string;
  district: string | null;
  state: string | null;
  pricePerQuintal: number;
  observedAt: string;
  source: string | null;
  createdAt: string;
}

export interface HistoricalPricePoint {
  date: string;
  price: number;
  msp: number | null;
}

interface MarketPricesResponse {
  success: boolean;
  count: number;
  data: MandiPriceRecord[];
}

async function fetchMarketPrices(
  params: URLSearchParams
): Promise<MandiPriceRecord[]> {
  const response = await fetch(
    `/api/market-prices${params.size ? `?${params.toString()}` : ''}`,
    { credentials: 'include' }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch market prices');
  }

  const result: MarketPricesResponse = await response.json();

  if (!result.success) {
    throw new Error('Market prices could not be loaded');
  }

  return result.data;
}

export async function fetchMandiPrices(
  filterQuery?: string
): Promise<MandiPriceRecord[]> {
  const params = new URLSearchParams();

  if (filterQuery?.trim()) {
    params.set('search', filterQuery.trim());
  }

  return fetchMarketPrices(params);
}

export async function fetchPriceTrendData(
  commodity: string
): Promise<HistoricalPricePoint[]> {
  const params = new URLSearchParams();

  const cropName =
    commodity.trim().toLowerCase() === 'paddy'
      ? 'Rice'
      : commodity.trim();

  if (cropName) {
    params.set('cropName', cropName);
  }

  const records = await fetchMarketPrices(params);

  return records.slice(0, 7).reverse().map((record) => ({
    date: new Date(record.observedAt).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
    }),
    price: Number(record.pricePerQuintal),
    msp: null,
  }));
}