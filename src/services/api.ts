import { FarmerProfile, ExpenseRecord, CropScanReport, CalendarTask, FarmingHistoryItem, FamilyMember } from '../types';


const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function apiFetch(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: 'include', // Required for cross-domain cookies between Vercel and Render
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  return response;
}

export interface WeatherApiData {
  location: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
  };

  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    pressure: number;
    windSpeed: number;
    description: string;
    condition: string;
    icon: string;
  };

  forecast: {
    day: string;
    date: string;
    maxTemp: number;
    minTemp: number;
    rainProb: number;
    condition: string;
  }[];
}

export interface CropRecord {
  id: string;
  name: string;
  localName?: string | null;
  scientificName?: string | null;
  category: string;
  season?: string | null;
  durationDays?: string | null;
  description?: string | null;
  suitableSoil?: string[];
  climate?: string | null;
  waterRequirement?: string | null;
  nutrientRequirement?: string | null;
  commonDiseases?: string[];
  expectedYield?: string | null;
  agronomyTips?: string[];
  imageUrl?: string | null;
  isActive?: boolean;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  shortName?: string | null;
  hindiName?: string | null;
  category: string;
  eligibility?: string[];
  benefits: string;
  requiredDocuments?: string[];
  documentsRequired?: string[];
  officialLink?: string | null;
  officialUrl?: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  count: number;
  data: T[];
  message?: string;
}

async function getData<T>(endpoint: string): Promise<T[]> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {credentials: 'include',});

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  const result: ApiResponse<T> = await response.json();

  if (!result.success) {
    throw new Error(result.message || 'Failed to fetch data');
  }

  return result.data;
}

export function fetchCrops(): Promise<CropRecord[]> {
  return getData<CropRecord>('/api/crops');
}

export function fetchGovernmentSchemes(): Promise<GovernmentScheme[]> {
  return getData<GovernmentScheme>('/api/government-schemes');
}


export interface RegisterData {
  fullName: string;
  mobile: string;
  email: string;
  password: string;
  language: string;
  state: string;
  district: string;
  village: string;
  landArea: number;
  soilType: string;
  irrigationSource: string;
  currentCrop: string;
  cropStage: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: 'ADMIN' | 'FARMER' | 'FAMILY_MEMBER';
  profile: {
    fullName: string;
    mobile: string | null;
    state: string | null;
    district: string | null;
    village: string | null;
    landArea: number | string | null;
    soilType: string | null;
    irrigation: string | null;
    currentCrop: string | null;
    cropStage: string | null;
    language: string | null;
  } | null;
}

interface AuthResponse {
  success: boolean;
  message: string;
  user?: AuthUser;
}

async function authRequest<T>(
  endpoint: string,
  method: 'GET' | 'POST',
  body?: unknown,
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Authentication request failed');
  }

  return result as T;
}

export function registerUser(data: RegisterData) {
  return authRequest<AuthResponse>(
    '/api/auth/register',
    'POST',
    data,
  );
}

export function loginUser(email: string, password: string) {
  return authRequest<AuthResponse>(
    '/api/auth/login',
    'POST',
    { email, password },
  );
}

export function getCurrentUser() {
  return authRequest<AuthResponse>(
    '/api/auth/me',
    'GET',
  );
}

export function logoutUser() {
  return authRequest<AuthResponse>(
    '/api/auth/logout',
    'POST',
  );
}


export interface AIChatResponse {
  success: boolean;
  response: string;
  message?: string;
}

export async function sendAIChatMessage(
  message: string,
  conversationHistory: {
    role: 'user' | 'assistant';
    content: string;
  }[],
  farmerProfile: object,
  language: string,
): Promise<AIChatResponse> {
  const response = await fetch(`${API_BASE_URL}/api/ai-chat`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      conversationHistory,
      farmerProfile,
      language,
    }),
  });

  const result: AIChatResponse = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'AI Chat request failed');
  }

  return result;
}

export const saveFarmerProfile = async (
  updated: Partial<FarmerProfile>
): Promise<FarmerProfile> => {
  const response = await fetch(`${API_BASE_URL}/api/farmer-profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(updated),
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Failed to update farmer profile');
  }

  return data.profile;
};

export const fetchExpenses = async (): Promise<ExpenseRecord[]> => {
  const response = await fetch(`${API_BASE_URL}/api/expenses`, {
    method: 'GET',
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch expenses');
  }

  return data.expenses;
};

export const addExpense = async (
  expense: Omit<ExpenseRecord, 'id'> & { cropName?: string }
): Promise<ExpenseRecord> => {
  const response = await fetch(`${API_BASE_URL}/api/expenses`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(expense),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to save expense');
  }

  return data.expense;
};


export const fetchCalendarTasks = async (): Promise<CalendarTask[]> => {
  const response = await fetch(`${API_BASE_URL}/api/calendar-tasks`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch calendar tasks');
  }

  return response.json();
};

export const addCalendarTaskApi = async (
  task: Omit<CalendarTask, 'id'>
): Promise<CalendarTask> => {
  const response = await fetch(`${API_BASE_URL}/api/calendar-tasks`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to create calendar task');
  }

  return response.json();
};

export const updateCalendarTaskApi = async (
  taskId: string,
  updates: Partial<Pick<CalendarTask, 'completed' | 'reminderEnabled'>>
): Promise<CalendarTask> => {
  const response = await fetch(
    `${API_BASE_URL}/api/calendar-tasks/${encodeURIComponent(taskId)}`,
    {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to update calendar task');
  }

  return response.json();
};

export const fetchFarmingHistory = async (): Promise<FarmingHistoryItem[]> => {
  const response = await fetch(`${API_BASE_URL}/api/farming-history`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch farming history');
  }

  const data = await response.json();
  return data.historyItems as FarmingHistoryItem[];
};

export const saveFarmingHistoryRecord = async (
  item: Omit<FarmingHistoryItem, 'id'>
): Promise<FarmingHistoryItem> => {
  const response = await fetch(`${API_BASE_URL}/api/farming-history`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(item),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || 'Failed to save farming history');
  }

  const data = await response.json();
  return data.historyItem as FarmingHistoryItem;
};


export const fetchCropScans = async (): Promise<CropScanReport[]> => {
  const response = await fetch(`${API_BASE_URL}/api/crop-scans`, {
    method: 'GET',
    credentials: 'include',
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to fetch crop scans');
  }

  return data.scans;
};

export const saveCropScanReport = async (
  report: CropScanReport
): Promise<CropScanReport> => {
  const response = await fetch(`${API_BASE_URL}/api/crop-scans`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(report),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || 'Failed to save crop scan');
  }

  return data.scan;
};

export type NewFamilyMember = Pick<
  FamilyMember,
  'name' | 'relationship' | 'mobile' | 'canViewFarm' | 'canManageFarm'
>;

const mapFamilyMember = (member: any): FamilyMember => ({
  id: member.id,
  name: member.name,
  fullName: member.name,
  relationship: member.relationship,
  relation: member.relationship,
  mobile: member.mobile,
  phone: member.mobile ?? '',
  role: member.canManageFarm ? 'Farm Management' : 'Family Member',
  canViewFarm: member.canViewFarm,
  canManageFarm: member.canManageFarm,
  permissions: member.canManageFarm ? 'Full Access' : 'View Access',
  invitedAt: member.createdAt,
  createdAt: member.createdAt,
  updatedAt: member.updatedAt,
  assignedTasks: [],
});

export const fetchFamilyMembers = async (): Promise<FamilyMember[]> => {
  const response = await fetch(`${API_BASE_URL}/api/family-members`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch family members');
  }

  const data = await response.json();
  return (data.familyMembers ?? []).map(mapFamilyMember);
};

export const addFamilyMemberApi = async (
  member: Omit<FamilyMember, 'id'>
): Promise<FamilyMember> => {
  const response = await fetch(`${API_BASE_URL}/api/family-members`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: member.name || member.fullName || '',
      relationship: member.relationship || member.relation || '',
      mobile: member.mobile ?? member.phone ?? '',
      canViewFarm: member.canViewFarm ?? true,
      canManageFarm: member.canManageFarm ?? false,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Failed to add family member');
  }

  const data = await response.json();
  return mapFamilyMember(data.familyMember);
};


interface NotificationApiResponse {
  id: string;
  title: string;
  message: string;
  type: string;
  readAt: string | null;
  createdAt: string;
}

export interface ApiNotification {
  id: string;
  title: string;
  message: string;
  description: string;
  timestamp: string;
  date: string;
  read: boolean;
  type: string;
}

// Convert the PostgreSQL response to the frontend format.
const mapNotification = (item: NotificationApiResponse): ApiNotification => ({
  id: item.id,
  title: item.title,
  message: item.message,
  description: item.message,
  timestamp: item.createdAt,
  date: item.createdAt,
  read: item.readAt !== null,
  type: item.type,
});

export const fetchNotificationsApi = async (): Promise<ApiNotification[]> => {
  const response = await fetch(`${API_BASE_URL}/api/notifications`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch notifications');
  }

  const data = await response.json();
  return (data.notifications ?? []).map(mapNotification);
};

export const createNotificationApi = async (notification: {
  title: string;
  message: string;
  type?: string;
}): Promise<ApiNotification> => {
  const response = await fetch(`${API_BASE_URL}/api/notifications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(notification),
  });

  if (!response.ok) {
    throw new Error('Failed to create notification');
  }

  const data = await response.json();
  return mapNotification(data.notification);
};

export const markNotificationReadApi = async (
  id: string
): Promise<ApiNotification> => {
  const response = await fetch(
    `${API_BASE_URL}/api/notifications/${id}/read`,
    {
      method: 'PATCH',
      credentials: 'include',
    }
  );

  if (!response.ok) {
    throw new Error('Failed to mark notification as read');
  }

  const data = await response.json();
  return mapNotification(data.notification);
};

export const markAllNotificationsReadApi = async (): Promise<void> => {
  const response = await fetch(
    `${API_BASE_URL}/api/notifications/read-all`,
    {
      method: 'PATCH',
      credentials: 'include',
    }
  );

  if (!response.ok) {
    throw new Error('Failed to mark all notifications as read');
  }
};


export interface WeatherData {
  location: {
    name: string;
    country: string;
    latitude: number;
    longitude: number;
  };

  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    pressure: number;
    windSpeed: number;
    description: string;
    condition: string;
    icon: string;
  };
}

export async function fetchWeatherApi(
  city: string = "Prayagraj"
): Promise<WeatherApiData> {
  const response = await fetch(
    `${API_BASE_URL}/api/weather?city=${encodeURIComponent(city)}`,
    {
      credentials: "include",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to fetch weather");
  }

  return result.data;
}