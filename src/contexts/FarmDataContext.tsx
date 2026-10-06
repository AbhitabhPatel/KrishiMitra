import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  ActionPlanTask,
  CropScanReport,
  CalendarTask,
  FarmingHistoryItem,
  ExpenseRecord,
  AppNotification,
  WeatherData,
  FamilyMember,
} from '../types';

import {
  fetchExpenses,
  addExpense,
  fetchCropScans,
  saveCropScanReport,
  fetchFarmingHistory,
  saveFarmingHistoryRecord,
  fetchCalendarTasks,
  addCalendarTaskApi,
  updateCalendarTaskApi,
  fetchFamilyMembers,
  addFamilyMemberApi,
  fetchNotificationsApi,
  createNotificationApi,
  markNotificationReadApi,
  markAllNotificationsReadApi,
  fetchWeatherApi,
} from '../services/api';

import {
  DEFAULT_ACTION_PLANS,
  DEFAULT_WEATHER_DATA,
} from '../constants/cropsData';

import { fetchAIActionPlan } from '../services/gemini';
import { useAuth } from './AuthContext';
import { useLanguage } from './LanguageContext';

export interface EmergencyAlertData {
  active: boolean;
  type: 'Heavy Rain' | 'Storm' | 'Heatwave' | 'Pest Outbreak' | 'Frost' | 'None';
  severity: 'Warning' | 'High Alert' | 'Critical Red Alert';
  headline: string;
  guidance: string[];
  issuedAt: string;
}

interface FarmDataContextType {
  actionPlans: ActionPlanTask[];
  loadingActionPlan: boolean;
  selectedActionDetail: ActionPlanTask | null;
  setSelectedActionDetail: (task: ActionPlanTask | null) => void;
  toggleActionCompleted: (id: string) => void;
  refreshActionPlan: () => Promise<void>;

  cropScans: CropScanReport[];
  addCropScan: (scan: CropScanReport) => Promise<void>;
  selectedScanDetail: CropScanReport | null;
  setSelectedScanDetail: (scan: CropScanReport | null) => void;

  calendarTasks: CalendarTask[];
  toggleCalendarTask: (taskId: string) => Promise<void>;
  toggleTaskReminder: (taskId: string) => Promise<void>;
  addCalendarTask: (task: Omit<CalendarTask, 'id'>) => Promise<void>;

  historyItems: FarmingHistoryItem[];
  addHistoryRecord: (item: Omit<FarmingHistoryItem, 'id'>) => Promise<void>;

  farmingHistory: FarmingHistoryItem[];
  addHistoryItem: (item: Omit<FarmingHistoryItem, 'id'>) => void;
  scanHistory: CropScanReport[];

  familyMembers: FamilyMember[];
  addFamilyMember: (
    member: Omit<FamilyMember, 'id'>
  ) => Promise<void>;

  expenses: ExpenseRecord[];
  addExpenseRecord: (expense: Omit<ExpenseRecord, 'id'>) => Promise<void>;

  notifications: AppNotification[];
  unreadNotificationCount: number;
  markAsRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;

  weather: WeatherData;
  emergencyAlert: EmergencyAlertData | null;
  dismissEmergencyAlert: () => void;
  triggerEmergencyAlert: (alert: EmergencyAlertData) => void;
}

const FarmDataContext = createContext<FarmDataContextType | undefined>(undefined);

export const FarmDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { farmerProfile } = useAuth();
  const { language } = useLanguage();

  const [actionPlans, setActionPlans] = useState<ActionPlanTask[]>(DEFAULT_ACTION_PLANS);
  const [loadingActionPlan, setLoadingActionPlan] = useState<boolean>(false);
  const [selectedActionDetail, setSelectedActionDetail] = useState<ActionPlanTask | null>(null);

  const [cropScans, setCropScans] = useState<CropScanReport[]>([]);
  const [selectedScanDetail, setSelectedScanDetail] = useState<CropScanReport | null>(null);

  const [calendarTasks, setCalendarTasks] = useState<CalendarTask[]>([]);
  const [historyItems, setHistoryItems] = useState<FarmingHistoryItem[]>([]);

  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [weather, setWeather] = useState<WeatherData>(DEFAULT_WEATHER_DATA);

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);

  const addFamilyMember = async (
    member: Omit<FamilyMember, 'id'>
  ) => {
    const savedMember = await addFamilyMemberApi(member);
    setFamilyMembers((prev) => [...prev, savedMember]);
  };

  const evaluateWeatherEmergency = (weatherData: WeatherData) => {
    const temperature = weatherData.currentTemp;
    const windSpeed = weatherData.windSpeed;
    const condition = weatherData.condition.toLowerCase();
    const location = weatherData.location;

    // Heatwave
    if (temperature >= 40) {
      triggerEmergencyAlert({
        active: true,
        type: 'Heatwave',
        severity: temperature >= 45 ? 'Critical Red Alert' : 'High Alert',
        headline: `Extreme heat alert: ${Math.round(temperature)}°C temperature recorded in ${location}.`,
        guidance: [
          'Avoid field work during peak afternoon heat.',
          'Provide sufficient drinking water for workers and livestock.',
          'Irrigate crops according to soil moisture and crop requirements.',
          'Monitor crops for heat stress and wilting.',
        ],
        issuedAt: new Date().toISOString(),
      });

      return;
    }

    // Storm / high wind
    if (
      windSpeed >= 17.2 ||
      condition.includes('storm')
    ) {
      triggerEmergencyAlert({
        active: true,
        type: 'Storm',
        severity: windSpeed >= 25 ? 'Critical Red Alert' : 'High Alert',
        headline: `Strong wind conditions detected in ${location}.`,
        guidance: [
          'Secure loose equipment and agricultural structures.',
          'Support tall crops to reduce wind lodging.',
          'Avoid spraying pesticides or fertilizers during strong winds.',
          'Move harvested produce to a safe covered location.',
        ],
        issuedAt: new Date().toISOString(),
      });

      return;
    }

    // Heavy rain / thunderstorm
    if (
      condition.includes('thunderstorm') ||
      condition.includes('rain')
    ) {
      triggerEmergencyAlert({
        active: true,
        type: 'Heavy Rain',
        severity: condition.includes('thunderstorm')
          ? 'High Alert'
          : 'Warning',
        headline: `Rainfall conditions detected in ${location}.`,
        guidance: [
          'Postpone pesticide and fertilizer spraying during rainfall.',
          'Ensure field drainage channels are clear.',
          'Protect harvested produce, seeds, and fertilizers from moisture.',
          'Monitor fields for waterlogging.',
        ],
        issuedAt: new Date().toISOString(),
      });

      
    }
  };


  const [emergencyAlert, setEmergencyAlert] =
    useState<EmergencyAlertData | null>(null);

  // Initial load
  useEffect(() => {
    fetchCropScans()
      .then(setCropScans)
      .catch((error) => {
        console.error('Failed to fetch crop scans:', error);
      });
    fetchCalendarTasks()
      .then(setCalendarTasks)
      .catch((error) => {
        console.error('Failed to load calendar tasks:', error);
      });
    fetchFarmingHistory()
      .then(setHistoryItems)
      .catch((error) => {
        console.error('Failed to load farming history:', error);
      });

    fetchFamilyMembers()
      .then(setFamilyMembers)
      .catch((error) => {
        console.error('Failed to load family members:', error);
      });

    fetchExpenses()
      .then(setExpenses)
      .catch((error) => {
        console.error('Failed to load expenses:', error);
      });

    fetchWeatherApi()
      .then((weatherData) => {
        const normalizedWeather: WeatherData = {
          location: `${weatherData.location.name}, ${weatherData.location.country}`,
          currentTemp: weatherData.current.temperature,
          feelsLike: weatherData.current.feelsLike,
          condition: weatherData.current.description,
          humidity: weatherData.current.humidity,
          rainProbability: 0,
          windSpeed: weatherData.current.windSpeed,
          uvIndex: 0,
          sunrise: '',
          sunset: '',
          agroAdvice: '',
          dailyForecast: [],
          alerts: [],
          forecast: weatherData.forecast ?? [],
        };

        setWeather(normalizedWeather);
        evaluateWeatherEmergency(normalizedWeather);
      })
      .catch((error) => {
        console.warn('Failed to load weather:', error);
      });


    fetchNotificationsApi()
      .then(setNotifications)
      .catch((error) => {
        console.error('Failed to load notifications:', error);
      });
  }, []);

  const refreshActionPlan = async () => {
    setLoadingActionPlan(true);
    try {
      const res = await fetchAIActionPlan(
        farmerProfile,
        `${weather.condition}, ${weather.currentTemp}°C`,
        language
      );
      if (res && res.tasks && res.tasks.length > 0) {
        setActionPlans(res.tasks);
      }
    } catch (e) {
      console.warn('Action plan refresh fallback:', e);
    } finally {
      setLoadingActionPlan(false);
    }
  };

  const toggleActionCompleted = async (id: string) => {
    setActionPlans((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const isDone = !item.completed;
          if (isDone) {
            // Log to farming history
            addHistoryRecord({
              date: new Date().toISOString().split('T')[0],
              activityType: 'Fertilizer',
              title: item.title,
              description: item.shortSummary,
              notes: 'Completed from AI Action Plan recommendation',
            });
          }
          return { ...item, completed: isDone };
        }
        return item;
      })
    );
  };

  const addCropScan = async (scan: CropScanReport) => {
    const saved = await saveCropScanReport(scan);
    setCropScans((prev) => [saved, ...prev]);
    setSelectedScanDetail(saved);
    // Also add to history
    await addHistoryRecord({
      date: scan.createdAt ? scan.createdAt.split('T')[0] : new Date().toISOString().split('T')[0],
      activityType: 'Crop Scan',
      title: `AI Health Scan: ${scan.cropName}`,
      description: `Health score: ${scan.healthScore}/100. ${scan.disease?.detected ? `Disease: ${scan.disease.name}` : 'No disease detected'}`,
      notes: scan.aiRecommendation?.summary ?? 'No recommendation available.',
    });

    try {
      const notification = await createNotificationApi({
        title: `Crop Scan Completed: ${scan.cropName}`,
        message: `Health score is ${scan.healthScore}/100. Action required: ${scan.aiRecommendation?.summary ?? 'No recommendation available.'
          }`,
        type: 'AI Advice',
      });
      setNotifications((prev) => [notification, ...prev]);
    } catch (error) {
      console.error('Failed to save crop scan notification:', error);
    }

  };

  const toggleCalendarTask = async (taskId: string) => {
    const target = calendarTasks.find((t) => t.id === taskId);
    if (!target) return;

    const savedTask = await updateCalendarTaskApi(taskId, {
      completed: !target.completed,
    });

    setCalendarTasks((prev) =>
      prev.map((task) => (task.id === taskId ? savedTask : task))
    );

    if (savedTask.completed) {
      await addHistoryRecord({
        date: new Date().toISOString().split('T')[0],
        activityType: 'Ploughing',
        title: savedTask.taskName,
        description: `Stage: ${savedTask.stage}. Completed on schedule.`,
        notes: savedTask.notes,
      });
    }
  };

  const toggleTaskReminder = async (taskId: string) => {
    const target = calendarTasks.find((t) => t.id === taskId);
    if (!target) return;

    const savedTask = await updateCalendarTaskApi(taskId, {
      reminderEnabled: !target.reminderEnabled,
    });

    setCalendarTasks((prev) =>
      prev.map((task) => (task.id === taskId ? savedTask : task))
    );
  };

  const addCalendarTask = async (task: Omit<CalendarTask, 'id'>) => {
    const savedTask = await addCalendarTaskApi(task);
    setCalendarTasks((prev) => [savedTask, ...prev]);
  };

  const addHistoryRecord = async (
    item: Omit<FarmingHistoryItem, 'id'>
  ) => {
    const savedItem = await saveFarmingHistoryRecord(item);

    setHistoryItems((prev) => [savedItem, ...prev]);
  };

  const addExpenseRecord = async (
    expense: Omit<ExpenseRecord, 'id'>
  ) => {
    const saved = await addExpense(expense);

    setExpenses((prev) => [saved, ...prev]);

    // Also add to farming history
    await addHistoryRecord({
      date: expense.date,
      activityType: 'Sale',
      title: `Expense Logged: ₹${expense.amount} (${expense.category})`,
      description: expense.notes,
      cost: expense.amount,
    });
  };


  const markAsRead = async (id: string) => {
    try {
      const updatedNotification = await markNotificationReadApi(id);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, ...updatedNotification, read: true }
            : notification
        )
      );
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllRead = async () => {
    try {
      await markAllNotificationsReadApi();

      setNotifications((current) =>
        current.map((notification) => ({ ...notification, read: true }))
      );
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  const triggerEmergencyAlert = async (alert: EmergencyAlertData) => {
    setEmergencyAlert(alert);

    // Prevent duplicate notifications for the same active alert
    if (
      emergencyAlert?.active &&
      emergencyAlert.type === alert.type &&
      emergencyAlert.headline === alert.headline
    ) {
      return;
    }

    try {
      const notification = await createNotificationApi({
        title: `EMERGENCY ALERT: ${alert.type}`,
        message: alert.headline,
        type: 'Emergency Alerts',
      });

      setNotifications((prev) => [notification, ...prev]);
    } catch (error) {
      console.error('Failed to save emergency notification:', error);
    }
  };

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  return (
    <FarmDataContext.Provider
      value={{
        farmingHistory: historyItems,
        addHistoryItem: addHistoryRecord,
        scanHistory: cropScans,
        familyMembers,
        addFamilyMember,
        actionPlans,
        loadingActionPlan,
        selectedActionDetail,
        setSelectedActionDetail,
        toggleActionCompleted,
        refreshActionPlan,
        cropScans,
        addCropScan,
        selectedScanDetail,
        setSelectedScanDetail,
        calendarTasks,
        toggleCalendarTask,
        toggleTaskReminder,
        addCalendarTask,
        historyItems,
        addHistoryRecord,
        expenses,
        addExpenseRecord,
        notifications,
        unreadNotificationCount,
        markAsRead,
        markAllRead,
        weather,
        emergencyAlert,
        dismissEmergencyAlert: () => setEmergencyAlert(null),
        triggerEmergencyAlert,
      }}
    >
      {children}
    </FarmDataContext.Provider>
  );
};

export const useFarmData = () => {
  const context = useContext(FarmDataContext);
  if (!context) {
    throw new Error('useFarmData must be used within a FarmDataProvider');
  }
  return context;
};
