import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useLoginMutation } from '../../../shared/api/services/authApi';
import { useAuth } from '../../../shared/state/AuthContext';
import { loginSchema, LoginFormData } from './schema';

export const useLogin = () => {
  const navigate = useNavigate();
  const { refreshAuth } = useAuth();
  const [loginMutation, { isLoading }] = useLoginMutation();
  const [generalError, setGeneralError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setGeneralError(null);
    try {
      const result = await loginMutation(data).unwrap();
      if (result.success) {
        await refreshAuth();
        navigate('/dashboard');
      }
    } catch (error: any) {
      const errorMessage =
        error?.data?.error?.message ||
        error?.error?.message ||
        error?.message ||
        'Invalid email or password';
      setGeneralError(errorMessage);
    }
  };

  return {
    register,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    isLoading,
    generalError,
  };
};

