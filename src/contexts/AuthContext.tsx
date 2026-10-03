
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import { FarmerProfile } from '../types';
import {saveFarmerProfile } from '../services/api';

import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  type AuthUser,
} from '../services/api';

const toFarmerProfile = (user: AuthUser): FarmerProfile => {
  const profile = user.profile;
  const now = new Date().toISOString();

  return {
    id: user.id,
    fullName: profile?.fullName ?? user.email,
    mobile: profile?.mobile ?? '',
    email: user.email,
    language: (profile?.language ?? 'hi') as FarmerProfile['language'],
    state: profile?.state ?? '',
    district: profile?.district ?? '',
    village: profile?.village ?? '',
    landArea: Number(profile?.landArea ?? 0),
    soilType: (profile?.soilType ?? 'Alluvial') as FarmerProfile['soilType'],
    irrigationSource: (profile?.irrigation ?? 'Tube well') as FarmerProfile['irrigationSource'],
    currentCrop: profile?.currentCrop ?? 'Wheat',
    cropStage: (profile?.cropStage ?? 'Sowing') as FarmerProfile['cropStage'],
    createdAt: now,
    updatedAt: now,
  };
};

export interface RegisterFormData {
  fullName: string;
  mobile: string;
  email: string;
  password?: string;
  language: FarmerProfile['language'];
  state: string;
  district: string;
  village: string;
  landArea: number;
  soilType: FarmerProfile['soilType'];
  irrigationSource: FarmerProfile['irrigationSource'];
  currentCrop: string;
  cropStage: FarmerProfile['cropStage'];
}

interface AuthContextType {
  isAuthenticated: boolean;
  authInitialized: boolean;
  farmerProfile: FarmerProfile;
  loading: boolean;
  login: (
    email: string,
    password?: string,
    rememberMe?: boolean
  ) => Promise<void>;
  register: (data: RegisterFormData) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (
    updated: Partial<FarmerProfile>
  ) => Promise<FarmerProfile>;
  forgotPassword: (email: string) => Promise<string>;
  isOffline: boolean;
  familyRole: 'Owner' | 'Family Member';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authInitialized, setAuthInitialized] = useState(false);

  const [farmerProfile, setFarmerProfile] = useState<FarmerProfile>({
    id: 'farmer_p1807',
    fullName: 'Sardar Gurpreet Singh',
    mobile: '+91 98765 43210',
    email: 'gurpreet.singh@krishimitra.in',
    language: 'hi',
    state: 'Punjab',
    district: 'Ludhiana',
    village: 'Samrala Khurd',
    landArea: 4,
    soilType: 'Alluvial',
    irrigationSource: 'Tube well',
    currentCrop: 'Wheat (HD 3086)',
    cropStage: 'Crown Root / Tillering',
    createdAt: '2026-08-15T08:00:00Z',
    updatedAt: new Date().toISOString(),
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [isOffline, setIsOffline] = useState<boolean>(
    () => !navigator.onLine
  );
  const [familyRole] = useState<'Owner' | 'Family Member'>('Owner');

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const checkSession = async () => {
      try {
        const result = await getCurrentUser();

        if (result.user) {
          setFarmerProfile(toFarmerProfile(result.user));
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
        setAuthInitialized(true);
      }
    };

    void checkSession();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const login = async (
    email: string,
    password?: string,
    _rememberMe: boolean = true
  ): Promise<void> => {
    if (!password) {
      throw new Error('Password is required.');
    }

    setLoading(true);

    try {
      const result = await loginUser(email, password);
      const user = result.user ?? (await getCurrentUser()).user;

      if (!user) {
        throw new Error('User details were not returned by the server.');
      }

      setFarmerProfile(toFarmerProfile(user));
      setIsAuthenticated(true);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterFormData): Promise<void> => {
    if (!data.password) {
      throw new Error('Password is required for registration.');
    }

    setLoading(true);

    try {
      await registerUser({
        fullName: data.fullName,
        mobile: data.mobile,
        email: data.email,
        password: data.password,
        language: data.language || 'hi',
        state: data.state,
        district: data.district,
        village: data.village,
        landArea: Number(data.landArea),
        soilType: data.soilType,
        irrigationSource: data.irrigationSource ?? 'Tube well',
        currentCrop: data.currentCrop,
        cropStage: data.cropStage,
      });

      // Log in after registration to establish a backend session.
      const result = await loginUser(data.email, data.password);
      const user = result.user ?? (await getCurrentUser()).user;

      if (!user) {
        throw new Error(
          'Registration succeeded, but user details were not returned.'
        );
      }

      setFarmerProfile(toFarmerProfile(user));
      setIsAuthenticated(true);
    } finally {
      setLoading(false);
    }
  };


  const logout = async (): Promise<void> => {
    setLoading(true);

    try {
      await logoutUser();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      setIsAuthenticated(false);
      setLoading(false);
    }
  };

  const updateProfile = async (
    updated: Partial<FarmerProfile>
  ): Promise<FarmerProfile> => {

    const saved = await saveFarmerProfile(updated);
    setFarmerProfile(saved);
    return saved;
  };

  const forgotPassword = async (email: string): Promise<string> => {
    // Password-reset API is not currently implemented in api.ts.
    return `Password reset is not yet connected to the backend for ${email}.`;
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        authInitialized,
        farmerProfile,
        loading,
        login,
        register,
        logout,
        updateProfile,
        forgotPassword,
        isOffline,
        familyRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
