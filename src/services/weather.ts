import { WeatherData } from '../types';
import { DEFAULT_WEATHER_DATA } from '../constants/cropsData';

export async function fetchWeatherData(district: string = 'Ludhiana', state: string = 'Punjab'): Promise<WeatherData> {
  // Can connect to OpenWeather / IMD API when key provided in .env
  return {
    ...DEFAULT_WEATHER_DATA,
    location: `${district}, ${state}`,
  };
}

export interface WaterPlannerStats {
  rainProbabilityNext48h: number;
  cropDailyWaterNeedMm: number;
  recommendedNextIrrigationDate: string;
  daysUntilNextIrrigation: number;
  soilMoisturePercentage: number;
  status: 'Optimal' | 'Moisture Depleting' | 'Critical Stress' | 'Excess Water';
  waterSavingTips: string[];
}

export function calculateWaterPlannerStats(
  crop: string = 'Wheat',
  cropStage: string = 'Tillering',
  lastIrrigationDaysAgo: number = 6
): WaterPlannerStats {
  const isWheat = crop.toLowerCase().includes('wheat');
  const isPaddy = crop.toLowerCase().includes('paddy') || crop.toLowerCase().includes('rice');

  let daysUntil = Math.max(0, (isPaddy ? 3 : 8) - lastIrrigationDaysAgo);
  let moisture = Math.max(20, 85 - lastIrrigationDaysAgo * 7);

  let status: WaterPlannerStats['status'] = 'Optimal';
  if (moisture < 45) status = 'Critical Stress';
  else if (moisture < 65) status = 'Moisture Depleting';

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + daysUntil);

  return {
    rainProbabilityNext48h: 12,
    cropDailyWaterNeedMm: isPaddy ? 8.5 : 3.8,
    recommendedNextIrrigationDate: nextDate.toISOString().split('T')[0],
    daysUntilNextIrrigation: daysUntil,
    soilMoisturePercentage: moisture,
    status,
    waterSavingTips: [
      'Adopt Alternate Wetting and Drying (AWD) or Drip/Micro-sprinkler to save 30-40% water.',
      'Irrigate during early morning or evening to curtail evaporation by up to 22%.',
      'Apply straw or stubble mulching in row spacing to retain root zone humidity.',
      'Use border strip or laser leveled basins for uniform moisture distribution.'
    ],
  };
}
