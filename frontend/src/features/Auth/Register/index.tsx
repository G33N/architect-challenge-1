import React from 'react';
import { Link } from 'react-router-dom';
import { useRegister } from './hook';
import { Input } from '../../../shared/components/Input';
import { Button } from '../../../shared/components/Button';

export const RegisterPage: React.FC = () => {
  const { register, handleSubmit, errors, isLoading, generalError } =
    useRegister();

  return (
    <div className="bg-white py-8 px-6 shadow rounded-lg">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Create account</h2>
        <p className="mt-2 text-sm text-gray-600">
          Or{' '}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:text-blue-500"
          >
            sign in to your existing account
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Username"
          type="text"
          {...register('username')}
          error={errors.username?.message}
          required
        />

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
          placeholder="Min 8 chars, uppercase, lowercase, number"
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
          Create account
        </Button>
      </form>
    </div>
  );
};

export default RegisterPage;

