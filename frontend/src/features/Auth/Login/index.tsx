import React from 'react';
import { Link } from 'react-router-dom';
import { useLogin } from './hook';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';

export const LoginPage: React.FC = () => {
  const { register, handleSubmit, errors, isLoading, generalError } = useLogin();

  return (
    <div className="bg-white py-8 px-6 shadow rounded-lg">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Sign in</h2>
        <p className="mt-2 text-sm text-gray-600">
          Or{' '}
          <Link
            to="/register"
            className="font-medium text-blue-600 hover:text-blue-500"
          >
            create a new account
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          {...register('email')}
          error={errors.email?.message}
          required
        />

        <Input
          label="Password"
          type="password"
          {...register('password')}
          error={errors.password?.message}
          required
        />

        {generalError && (
          <div
            className="p-3 bg-red-50 border border-red-200 rounded-md"
            role="alert"
          >
            <p className="text-sm text-red-600">{generalError}</p>
          </div>
        )}

        <Button
          type="submit"
          fullWidth
          loading={isLoading}
          disabled={isLoading}
        >
          Sign in
        </Button>
      </form>
    </div>
  );
};

export default LoginPage;

