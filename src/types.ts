export type SupportedLanguage =
  | 'en'
  | 'hi'
  | 'pa'
  | 'mr'
  | 'te'
  | 'gu'
  | 'ta'
  | 'kn'
  | 'ml'
  | 'bn'
  | 'or'
  | 'as'
  | 'bho';

export type LanguageCode = SupportedLanguage;
export type ThemeMode = 'light' | 'dark' | 'system';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
}

export interface FarmerProfile {
  id: string;
  fullName: string;
  phoneNumber?: string;
  mobile?: string;
  email?: string;
  state: string;
  district: string;
  village?: string;
  landArea: number; // in acres
  soilType: string;
  currentCrop: string;
  cropStage: string;
  sowingDate?: string;
  irrigationType?: string;
  irrigationSource?: string;
  authUserId?: string;
  language?: SupportedLanguage;
  theme?: ThemeMode;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActionPlanTask {
  id: string;
  title: string;
  category?: 'Fertilizer' | 'Irrigation' | 'Pest Control' | 'Soil Preparation' | 'Harvest' | 'General' | string;
  priority: 'High' | 'Medium' | 'Low' | string;
  status?: string;
  icon?: any;
  reason?: string;
  whySuggested?: string;
  scientificExplanation?: string;
  recommendedAction?: string;
  stepByStepGuidance?: string[];
  stepByStepGuide?: string[];
  bestTime?: string;
  bestTimeToPerform?: string;
  shortSummary: string;
  completed?: boolean;
  completedAt?: string;
  scientificReason?: string;
  requiredInputs?: string[];
  stepByStepInstructions?: string[];
  expectedBenefits?: string;
  riskIfIgnored?: string;
  estimatedRiskIfIgnored?: string;
  suitableWeatherWindow?: string;
}

export interface CropScanReport {
  id: string;
  timestamp?: string;
  createdAt?: string;
  cropName: string;
  diseaseName?: string;
  hindiName?: string;
  confidence?: number;
  severity?: 'Low' | 'Moderate' | 'Severe' | string;
  healthScore: number;
  growthStage?: string;
  symptoms?: string[] | string;
  cause?: string;
  treatments?: {
    chemical?: string[];
    organic?: string[];
    preventive?: string[];
  };
  recommendedPesticide?: string;
  recommendedFertilizer?: string;
  irrigationAdvice?: string;
  imageUrl?: string;
  // Nested structure compatibility
  disease?: {
    detected: boolean;
    name: string;
    severity: string;
    confidence: number;
    symptoms: string;
  };
  pests?: {
    detected: boolean;
    name: string;
    severity: string;
    details: string;
  };
  waterStatus?: {
    status: string;
    moistureLevel: number;
    recommendation: string;
  };
  nutrientStatus?: {
    nitrogenDeficiency?: string;
    phosphorusDeficiency?: string;
    potassiumDeficiency?: string;
    summary: string;
  };
  weedDetection?: {
    detected: boolean;
    level: string;
    species: string;
  };
  leafHealth?: {
    chlorophyllLevel: string;
    leafSpotRatio: string;
    canopyVigor: string;
  };
  estimatedYield?: string;
  riskLevel?: string;
  aiRecommendation?: {
    summary: string;
    recommendedFertilizer: string;
    recommendedPesticide: string;
    waterRecommendation: string;
    preventiveMeasures: string[];
    recommendedRescanDate: string;
  };
}

export interface DayForecast {
  day: string;
  date: string;
  condition: string;
  maxTemp?: number;
  minTemp?: number;
  rainProb?: number;
  tempMax?: number;
  tempMin?: number;
  rainProbability?: number;
  humidity?: number;
  windSpeed?: number;
  icon?: any;
}

export interface EmergencyAlert {
  active: boolean;
  severity: 'warning' | 'critical' | 'info';
  headline: string;
  guidance: string[];
}

export interface WeatherData {
  currentTemp: number;
  condition: string;
  location: string;
  humidity: number;
  windSpeed: number;
  rainfallProb?: number;
  rainProbability?: number;
  uvIndex: number;
  feelsLike: number;
  sunrise: string;
  sunset: string;
  sprayConditionSafe?: boolean;
  sprayConditionReason?: string;
  agroAdvice?: string | string[];
  forecast?: DayForecast[];
  dailyForecast?: DayForecast[];
  emergencyAlert?: EmergencyAlert;
  alerts?: any;
}

export interface MandiPriceItem {
  id?: string;
  commodity: string;
  variety?: string;
  mandi: string;
  district: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  msp: number;
  trend: 'up' | 'down' | 'steady' | 'stable' | string;
  priceChange: number;
  arrivalsToday?: string;
  bestTimeToSellAdvice?: string;
  unit?: string;
  date?: string;
}

export interface CropEncyclopediaItem {
  id: string;
  name: string;
  hindiName: string;
  botanicalName?: string;
  category: string;
  season: string;
  durationDays: string | number;
  suitableSoil: string | string[];
  climate?: string;
  waterRequirement: string;
  nutrientRequirement?: string;
  commonDiseases?: string[];
  expectedYield?: string;
  averageYieldPerAcre?: string;
  description: string;
  agronomyTips?: string[];
  imageUrl?: string;
  varieties?: string[];
  sowingTime?: string;
  harvestTime?: string;
  seedRatePerAcre?: string;
  fertilizerGuidelines?: string;
  majorPestsAndDiseases?: string[];
}

export type CropInfo = CropEncyclopediaItem;

export interface GovernmentSchemeItem {
  id: string;
  name: string;
  shortName?: string;
  hindiName: string;
  category: string;
  eligibility: string | string[];
  benefits: string;
  requiredDocuments?: string[];
  documentsRequired?: string[];
  officialLink?: string;
  officialUrl?: string;
  bookmarked?: boolean;
}

export type GovernmentScheme = GovernmentSchemeItem;

export interface CalendarTask {
  id: string;
  crop: string;
  taskName: string;
  stage: string;
  dueDate: string;
  completed: boolean;
  reminderEnabled: boolean;
  category: string;
  notes: string;
}

export interface FarmingHistoryItem {
  id: string;
  date: string;
  title: string;
  description: string;
  category?: string;
  activityType?: string;
  cost?: number;
  notes?: string;
}

export interface ExpenseRecord {
  id: string;
  category: 'Seeds' | 'Fertilizers' | 'Pesticides' | 'Machinery' | 'Labour' | 'Fuel' | 'Irrigation' | 'Other' | string;
  amount: number;
  date: string;
  notes: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description?: string;
  message?: string;
  timestamp?: string;
  date?: string;
  read: boolean;
  type: 'weather' | 'pest' | 'task' | 'market' | string;
  priority?: 'high' | 'medium' | 'low' | string;
  link?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface FamilyMember {
  id: string;
  name: string;

  // Frontend fields
  fullName?: string;
  relation?: string;
  phone?: string;
  emailOrMobile?: string;
  role: string;
  permissions?: string;
  invitedAt?: string;
  assignedTasks?: string[];

  // PostgreSQL fields
  relationship?: string;
  mobile?: string | null;
  canViewFarm?: boolean;
  canManageFarm?: boolean;
  createdAt?: string;
  updatedAt?: string;
}