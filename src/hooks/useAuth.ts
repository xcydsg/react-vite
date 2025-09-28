import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { message } from 'antd';
import { authService } from '@/services/auth';
import { User, LoginRequest, RegisterRequest, AuthState } from '@/types/auth';

// 认证状态管理Hook
export const useAuth = () => {
  const navigate = useNavigate();
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // 初始化认证状态
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (authService.isAuthenticated()) {
          const user = authService.getCurrentUser();
          const token = authService.getToken();
          
          
          if (user && token) {
            setAuthState({
              user,
              token,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            authService.clearAuth();
            setAuthState({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        } else {
          setAuthState({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      } catch (error) {
        console.error('初始化认证状态失败:', error);
        authService.clearAuth();
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    };

    initAuth();
  }, []);

  // 登录
  const login = async (credentials: LoginRequest) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const response = await authService.login(credentials);
      
      if (response.code === 200) {
        const { token, user } = response.data;
        
        
        authService.setAuth(token, user);
        
        setAuthState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
        
        message.success('登录成功');
        navigate('/');
        return true;
      } else {
        message.error(response.message || '登录失败');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return false;
      }
    } catch (error: any) {
      console.error('登录失败:', error);
      const errorMessage = error.response?.data?.message || '登录失败，请检查网络连接';
      message.error(errorMessage);
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return false;
    }
  };

  // 注册
  const register = async (userData: RegisterRequest) => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      const response = await authService.register(userData);
      
      if (response.code === 201) {
        message.success('注册成功，请登录');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        navigate('/login');
        return true;
      } else {
        message.error(response.message || '注册失败');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return false;
      }
    } catch (error: any) {
      console.error('注册失败:', error);
      const errorMessage = error.response?.data?.message || '注册失败，请检查网络连接';
      message.error(errorMessage);
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return false;
    }
  };

  // 登出
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('登出请求失败:', error);
    } finally {
      authService.clearAuth();
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
      message.success('已登出');
      navigate('/login');
    }
  };

  // 更新用户信息
  const updateProfile = async (userData: Partial<User>) => {
    try {
      const response = await authService.updateProfile(userData);
      
      if (response.code === 200) {
        const updatedUser = response.data;
        authService.setAuth(authState.token!, updatedUser);
        
        setAuthState(prev => ({
          ...prev,
          user: updatedUser,
        }));
        
        message.success('个人信息更新成功');
        return true;
      } else {
        message.error(response.message || '更新失败');
        return false;
      }
    } catch (error: any) {
      console.error('更新用户信息失败:', error);
      const errorMessage = error.response?.data?.message || '更新失败，请检查网络连接';
      message.error(errorMessage);
      return false;
    }
  };

  return {
    ...authState,
    login,
    register,
    logout,
    updateProfile,
  };
};
