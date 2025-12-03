/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType } from '@/types';
import { authAPI } from '@/api/api';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/utils';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to safely extract error message from unknown errors
// (now using getErrorMessage from utils)

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on app start
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
      // Verify token is still valid
      authAPI.getProfile()
            .then(response => {
              const userData = response.data.data.user;
              setUser(userData);
              localStorage.setItem('user', JSON.stringify(userData));
            })
            .catch(() => {
              // Token is invalid
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              setUser(null);
            });
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await authAPI.login({ email, password });
      const { user: userData, token } = response.data.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      toast.success('Login successful!');
      return { success: true };
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Login failed');
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const register = async (email: string, username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await authAPI.register({ 
        name: username, 
        email, 
        password 
      });
      const { user: userData, token } = response.data.data;
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      
      toast.success('Registration successful!');
      return { success: true };
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Registration failed');
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      toast.success('Logged out successfully');
    }
  };

  const updateProfile = async (profileData: Record<string, unknown>) => {
    try {
      const response = await authAPI.updateProfile(profileData);
      const updatedUser = response.data.data.user;
      
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      toast.success('Profile updated successfully!');
      return updatedUser;
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Profile update failed');
      toast.error(message);
      throw new Error(message);
    }
  };
  const changePassword = async (passwordData: { currentPassword: string; newPassword: string }) => {
    try {
      await authAPI.changePassword(passwordData);
      toast.success('Password changed successfully!');
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Password change failed');
      toast.error(message);
      throw new Error(message);
    }
  };

  const isAdmin = user?.role === 'admin';

  const isAuthenticated = !!user && !!localStorage.getItem('token');

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      register, 
      logout, 
      updateProfile,
      changePassword,
      isAdmin, 
      isAuthenticated,
      loading 
    }}>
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
