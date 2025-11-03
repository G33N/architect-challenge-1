import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRegisterMutation } from '../../../shared/api/services/authApi';
import { useAuth } from '../../../shared/state/AuthContext';
import { registerSchema, RegisterFormData } from './schema';

export const useRegister = () => {
  const navigate = useNavigate();
  const { refreshAuth } = useAuth();
  const [registerMutation, { isLoading }] = useRegisterMutation();
  const [generalError, setGeneralError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setGeneralError(null);
    try {
      const result = await registerMutation(data).unwrap();
      if (result.success) {
        await refreshAuth();
        navigate('/dashboard');
      }
    } catch (error: any) {
      const errorMessage =
        error?.data?.error?.message ||
        error?.error?.message ||
        error?.message ||
        'Registration failed';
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

