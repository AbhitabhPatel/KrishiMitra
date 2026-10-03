import {
  ActionPlanTask,
  CropScanReport,
  FarmerProfile,
  ChatMessage,
} from '../types';

export interface ScanCropResponse {
  cropName: string;
  healthScore: number;
  growthStage: string;
  disease: {
    detected: boolean;
    name: string;
    severity: 'None' | 'Low' | 'Moderate' | 'Severe';
    confidence: number;
    symptoms: string;
  };
  pests: {
    detected: boolean;
    name: string;
    severity: 'None' | 'Low' | 'Moderate' | 'Severe';
    details: string;
  };
  waterStatus: {
    status: 'Deficit' | 'Adequate' | 'Excess';
    moistureLevel: number;
    recommendation: string;
  };
  nutrientStatus: {
    nitrogenDeficiency: 'None' | 'Mild' | 'Moderate' | 'Severe';
    phosphorusDeficiency: 'None' | 'Mild' | 'Moderate' | 'Severe';
    potassiumDeficiency: 'None' | 'Mild' | 'Moderate' | 'Severe';
    summary: string;
  };
  weedDetection: {
    detected: boolean;
    level: 'None' | 'Low' | 'Moderate' | 'High';
    species: string;
  };
  leafHealth: {
    chlorophyllLevel: string;
    leafSpotRatio: string;
    canopyVigor: string;
  };
  estimatedYield: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  aiRecommendation: {
    summary: string;
    recommendedFertilizer: string;
    recommendedPesticide: string;
    waterRecommendation: string;
    preventiveMeasures: string[];
    recommendedRescanDate: string;
  };
}

export async function scanCropWithAI(
  base64Image: string,
  cropHint: string,
  language: string = 'English'
): Promise<ScanCropResponse> {
  const res = await fetch('/api/scan-crop', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: base64Image, cropHint, language }),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Scan failed with status ${res.status}`);
  }
  return res.json();
}

export async function fetchAIActionPlan(
  profile: Partial<FarmerProfile>,
  weatherSummary: string = 'Sunny, 28°C',
  language: string = 'English'
): Promise<{ tasks: ActionPlanTask[] }> {
  const res = await fetch('/api/action-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      crop: profile.currentCrop || 'Wheat',
      cropStage: profile.cropStage || 'Crown Root / Tillering',
      location: `${profile.district || 'Ludhiana'}, ${profile.state || 'Punjab'}`,
      soilType: profile.soilType || 'Alluvial',
      lastIrrigationDaysAgo: 6,
      weatherCondition: weatherSummary,
      language,
    }),
  });
  if (!res.ok) {
    throw new Error('Failed to generate action plan');
  }
  return res.json();
}

export async function sendAIChatQuery(
  message: string,
  conversationHistory: ChatMessage[],
  farmerProfile: FarmerProfile,
  language: string = 'English'
): Promise<{ response: string; suggestedActions: string[] }> {
  const res = await fetch('/api/ai-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      conversationHistory,
      farmerProfile,
      language,
    }),
  });
  if (!res.ok) {
    throw new Error('AI Chat response error');
  }
  return res.json();
}

export interface CropPlannerRequest {
  state: string;
  district: string;
  landArea: number;
  soilType: string;
  budget: number;
  waterAvailability: string;
  season: string;
  language?: string;
}

export interface CropPlannerResult {
  bestCrop: {
    name: string;
    hindiName: string;
    suitabilityScore: number;
    reason: string;
    expectedInvestment: number;
    estimatedYield: string;
    estimatedRevenue: number;
    estimatedProfit: number;
    roiPercentage: string;
    waterRequirement: string;
    harvestDuration: string;
    riskLevel: 'Low' | 'Moderate' | 'High';
    fertilizerSchedule: Array<{ stage: string; recommendation: string }>;
    governmentSchemes: string[];
  };
  alternativeCrops: Array<{
    name: string;
    hindiName: string;
    suitabilityScore: number;
    expectedInvestment: number;
    estimatedProfit: number;
    waterRequirement: string;
    harvestDuration: string;
    keyAdvantage: string;
  }>;
}

export async function generateCropPlan(params: CropPlannerRequest): Promise<CropPlannerResult> {
  const res = await fetch('/api/crop-planner', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error('Crop planning failed');
  }
  return res.json();
}

export async function processVoiceQuery(
  transcript: string,
  language: string = 'Hindi',
  currentCrop: string = 'Wheat'
): Promise<{ spokenText: string; displayText: string; suggestedNext: string[] }> {
  const res = await fetch('/api/voice-assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, language, currentCrop }),
  });
  if (!res.ok) {
    throw new Error('Voice query processing failed');
  }
  return res.json();
}
