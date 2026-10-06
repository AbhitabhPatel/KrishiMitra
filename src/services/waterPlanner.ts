export interface WaterPlannerStats {
  status: 'Optimal' | 'Needs Irrigation';
  daysUntilNextIrrigation: number;
  recommendedNextIrrigationDate: string;
  rainProbabilityNext48h: number;
  soilMoisturePercentage: number;
  cropDailyWaterNeedMm: number;
  waterSavingTips: string[];
}

export function calculateWaterPlannerStats(
  currentCrop: string,
  cropStage: string,
  daysAgo: number
): WaterPlannerStats {
  const crop = currentCrop?.toLowerCase() ?? '';
  const stage = cropStage?.toLowerCase() ?? '';

  let cropDailyWaterNeedMm = 5;

  if (crop.includes('rice') || crop.includes('paddy')) {
    cropDailyWaterNeedMm = 7;
  } else if (crop.includes('wheat')) {
    cropDailyWaterNeedMm = 4.5;
  } else if (crop.includes('sugarcane')) {
    cropDailyWaterNeedMm = 6;
  } else if (
    crop.includes('mustard') ||
    crop.includes('gram') ||
    crop.includes('chickpea')
  ) {
    cropDailyWaterNeedMm = 3;
  }

  let irrigationInterval = 7;

  if (
    stage.includes('flower') ||
    stage.includes('fruit') ||
    stage.includes('grain')
  ) {
    irrigationInterval = 6;
  } else if (
    stage.includes('seedling') ||
    stage.includes('vegetative')
  ) {
    irrigationInterval = 5;
  }

  const daysUntilNextIrrigation = Math.max(
    0,
    irrigationInterval - daysAgo
  );

  const soilMoisturePercentage = Math.max(
    25,
    Math.min(90, 85 - daysAgo * 6)
  );

  const rainProbabilityNext48h = 10;

  const status =
    soilMoisturePercentage >= 60 && daysUntilNextIrrigation > 0
      ? 'Optimal'
      : 'Needs Irrigation';

  const recommendedDate = new Date();

  recommendedDate.setDate(
    recommendedDate.getDate() + daysUntilNextIrrigation
  );

  const recommendedNextIrrigationDate =
    recommendedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const waterSavingTips = [
    'Irrigate during early morning or evening to reduce evaporation losses.',
    'Check root-zone soil moisture before starting irrigation.',
    'Avoid irrigation immediately before expected rainfall.',
    'Use mulching to reduce soil moisture evaporation.',
    'Maintain field channels and avoid unnecessary water runoff.',
  ];

  return {
    status,
    daysUntilNextIrrigation,
    recommendedNextIrrigationDate,
    rainProbabilityNext48h,
    soilMoisturePercentage,
    cropDailyWaterNeedMm,
    waterSavingTips,
  };
}