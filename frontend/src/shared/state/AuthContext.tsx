import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { useGetProfileQuery, useLogoutMutation } from '../api/services/authApi';
import { User } from '../types/user.types';
import { clearAuthStorage } from '../api/client';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => void;
  refreshAuth: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

const getAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [hasToken, setHasToken] = useState<boolean>(() => !!getAccessToken());

  const checkToken = useCallback(() => {
    setHasToken(!!getAccessToken());
  }, []);

  useEffect(() => {
    checkToken();

    const handleStorageChange = () => {
      checkToken();
    };

    const handleCustomAuthChange = () => {
      checkToken();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('authTokenChanged', handleCustomAuthChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('authTokenChanged', handleCustomAuthChange);
    };
  }, [checkToken]);

  const { data, isLoading, error, refetch } = useGetProfileQuery(undefined, {
    skip: !hasToken,
  });

  const [logoutMutation] = useLogoutMutation();

  const refreshAuth = useCallback(async () => {
    checkToken();
    const currentToken = getAccessToken();
    if (currentToken) {
      await refetch();
    }
  }, [checkToken, refetch]);

  useEffect(() => {
    if (data?.success && data.data) {
      setUser(data.data);
    }
    if (error) {
      setUser(null);
      clearAuthStorage();
      setHasToken(false);
    }
  }, [data, error]);

  const logout = () => {
    logoutMutation();
    setUser(null);
    clearAuthStorage();
    setHasToken(false);
  };

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user && hasToken,
    isLoading: isLoading && hasToken,
    logout,
    refreshAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

