export type LanguageCode =
  | 'hi'
  | 'en'
  | 'mr'
  | 'pa'
  | 'gu'
  | 'ta'
  | 'te'
  | 'kn'
  | 'ml'
  | 'bn'
  | 'or'
  | 'as'
  | 'bho';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  flag?: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface FarmerProfile {
  id: string;
  authUserId?: string;
  fullName: string;
  mobile: string;
  email: string;
  language: LanguageCode;
  state: string;
  district: string;
  village: string;
  landArea: number; // in Acres
  soilType: 'Alluvial' | 'Black' | 'Red' | 'Sandy Loam' | 'Clay' | 'Laterite' | 'Loamy';
  irrigationSource: 'Tube well' | 'Canal' | 'Drip Irrigation' | 'Sprinkler' | 'Rainfed' | 'River/Pond';
  currentCrop: string;
  cropStage: 'Land Prep' | 'Sowing' | 'Germination' | 'Crown Root / Tillering' | 'Vegetative' | 'Flowering' | 'Grain Filling' | 'Maturity / Harvest';
  createdAt: string;
  updatedAt: string;
}

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface ActionPlanTask {
  id: string;
  title: string;
  priority: PriorityLevel;
  status: string; // 'Recommended' | 'Upcoming' | 'Monitoring' | 'Opportunity'
  icon: 'Droplets' | 'Sprout' | 'Bug' | 'TrendingUp' | 'ShieldAlert' | 'Sun';
  shortSummary: string;
  reason: string;
  scientificExplanation: string;
  recommendedAction: string;
  stepByStepGuide: string[];
  bestTime: string;
  expectedBenefits: string;
  estimatedRiskIfIgnored: string;
  completed?: boolean;
  createdAt?: string;
}

export interface CropScanDisease {
  detected: boolean;
  name: string;
  severity: 'None' | 'Low' | 'Moderate' | 'Severe';
  confidence: number;
  symptoms: string;
}

export interface CropScanPest {
  detected: boolean;
  name: string;
  severity: 'None' | 'Low' | 'Moderate' | 'Severe';
  details: string;
}

export interface CropScanWaterStatus {
  status: 'Deficit' | 'Adequate' | 'Excess';
  moistureLevel: number;
  recommendation: string;
}

export interface CropScanNutrientStatus {
  nitrogenDeficiency: 'None' | 'Mild' | 'Moderate' | 'Severe';
  phosphorusDeficiency: 'None' | 'Mild' | 'Moderate' | 'Severe';
  potassiumDeficiency: 'None' | 'Mild' | 'Moderate' | 'Severe';
  summary: string;
}

export interface CropScanWeed {
  detected: boolean;
  level: 'None' | 'Low' | 'Moderate' | 'High';
  species: string;
}

export interface CropScanLeafHealth {
  chlorophyllLevel: string;
  leafSpotRatio: string;
  canopyVigor: string;
}

export interface CropScanAIRecommendation {
  summary: string;
  recommendedFertilizer: string;
  recommendedPesticide: string;
  waterRecommendation: string;
  preventiveMeasures: string[];
  recommendedRescanDate: string;
}

export interface CropScanReport {
  id: string;
  userId?: string;
  cropName: string;
  imageUrl?: string;
  healthScore: number;
  growthStage: string;
  disease: CropScanDisease;
  pests: CropScanPest;
  waterStatus: CropScanWaterStatus;
  nutrientStatus: CropScanNutrientStatus;
  weedDetection: CropScanWeed;
  leafHealth: CropScanLeafHealth;
  estimatedYield: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  aiRecommendation: CropScanAIRecommendation;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  imageUrl?: string;
  suggestedActions?: string[];
}

export interface CalendarTask {
  id: string;
  crop: string;
  taskName: string;
  stage: string;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  reminderEnabled: boolean;
  category: 'Preparation' | 'Sowing' | 'Irrigation' | 'Fertilizer' | 'Pesticide' | 'Weeding' | 'Inspection' | 'Harvest' | 'Storage';
  notes?: string;
}

export interface FarmingHistoryItem {
  id: string;
  date: string; // YYYY-MM-DD
  activityType: 'Ploughing' | 'Seed Sowing' | 'Irrigation' | 'Fertilizer' | 'Pesticide' | 'Crop Scan' | 'Weather Alert' | 'Harvest' | 'Sale';
  title: string;
  description: string;
  cost?: number;
  notes?: string;
}

export type ExpenseCategory =
  | 'Seeds'
  | 'Fertilizers'
  | 'Pesticides'
  | 'Labour'
  | 'Machinery'
  | 'Fuel'
  | 'Transport'
  | 'Storage'
  | 'Other';

export interface ExpenseRecord {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string;
  notes: string;
}

export interface WeatherDay {
  day: string;
  date: string;
  tempMax: number;
  tempMin: number;
  condition: string;
  icon: string;
  rainProbability: number;
  humidity: number;
  windSpeed: number;
}

export interface WeatherData {
  location: string;
  currentTemp: number;
  feelsLike: number;
  condition: string;
  humidity: number;
  rainProbability: number;
  windSpeed: number;
  uvIndex: number;
  sunrise: string;
  sunset: string;
  agroAdvice: string;
  dailyForecast: WeatherDay[];
  alerts?: string[];

  forecast: {
    day: string;
    date: string;
    maxTemp: number;
    minTemp: number;
    rainProb: number;
  }[];
}

export interface MandiPriceItem {
  id: string;
  commodity: string;
  variety: string;
  mandi: string;
  district: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  msp: number;
  priceChange: number; // e.g. +45 or -20
  trend: 'up' | 'down' | 'stable';
  date: string;
  bestTimeToSellAdvice: string;
  unit: string;
}

export interface GovernmentSchemeItem {
  id: string;
  name: string;
  hindiName: string;
  category: 'Direct Income' | 'Insurance' | 'Credit' | 'Irrigation' | 'Mechanization' | 'Seeds/Fertilizer';
  eligibility: string[];
  benefits: string;
  requiredDocuments: string[];
  officialLink: string;
  bookmarked?: boolean;
}

export interface CropEncyclopediaItem {
  id: string;
  name: string;
  hindiName: string;
  botanicalName: string;
  category: 'Cereal' | 'Pulse' | 'Oilseed' | 'Cash Crop' | 'Vegetable' | 'Horticulture';
  season: 'Kharif' | 'Rabi' | 'Zaid' | 'Annual';
  durationDays: string;
  suitableSoil: string;
  climate: string;
  waterRequirement: string;
  nutrientRequirement: string;
  commonDiseases: string[];
  expectedYield: string;
  description: string;
  agronomyTips: string[];
  imageUrl: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'Weather' | 'AI Advice' | 'Emergency Alerts' | 'Crop Calendar' | 'Government Schemes' | 'Market Prices';
  date: string;
  read: boolean;
  link?: string;
}

export interface FamilyMember {
  id: string;
  fullName: string;
  emailOrMobile: string;
  role: 'Owner' | 'Family Member';
  permissions: 'Full Access' | 'View and Update';
  invitedAt: string;
}
