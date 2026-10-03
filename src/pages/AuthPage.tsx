
import React, { useState } from 'react';
import { useAuth, type RegisterFormData } from '../contexts/AuthContext';

export const AuthPage: React.FC = () => {
  const { login, register, loading } = useAuth();

  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState<RegisterFormData>({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    language: 'hi',
    state: '',
    district: '',
    village: '',
    landArea: 0,
    soilType: 'Alluvial',
    irrigationSource: 'Tube well',
    currentCrop: 'Wheat',
    cropStage: 'Sowing',
  });

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === 'landArea' ? Number(value) : value,
    } as RegisterFormData));
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError('');

    try {
      if (isRegistering) {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100 dark:bg-stone-950 p-4">
      <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-stone-900 p-6 sm:p-8 shadow-xl">
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-2xl text-white">
            🌱
          </div>
          <h1 className="text-3xl font-bold text-emerald-700 dark:text-emerald-400">
            KrishiMitra
          </h1>
          <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
            Your AI Companion from Seed to Harvest
          </p>
        </div>

        <h2 className="mb-5 text-xl font-semibold text-stone-800 dark:text-white">
          {isRegistering ? 'Create your farmer account' : 'Welcome back'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <>
              <div>
                <label className="mb-1 block text-sm font-medium">Full name</label>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Mobile number</label>
                <input
                  name="mobile"
                  type="tel"
                  value={form.mobile}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                  placeholder="Enter mobile number"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium">Email address</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
              placeholder="name@example.com"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <input
              name="password"
              type="password"
              value={form.password ?? ''}
              onChange={handleChange}
              required
              minLength={6}
              className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
              placeholder="Enter password"
            />
          </div>

          {isRegistering && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">State</label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                    placeholder="State"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">District</label>
                  <input
                    name="district"
                    value={form.district}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                    placeholder="District"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Village</label>
                <input
                  name="village"
                  value={form.village}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                  placeholder="Village"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Land area (acres)</label>
                  <input
                    name="landArea"
                    type="number"
                    min="0"
                    step="0.1"
                    value={form.landArea}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Soil type</label>
                  <select
                    name="soilType"
                    value={form.soilType}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                  >
                    <option value="Alluvial">Alluvial</option>
                    <option value="Black">Black</option>
                    <option value="Red">Red</option>
                    <option value="Sandy">Sandy</option>
                    <option value="Clayey">Clayey</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">Irrigation source</label>
                  <select
                    name="irrigationSource"
                    value={form.irrigationSource}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                  >
                    <option value="Tube well">Tube well</option>
                    <option value="Canal">Canal</option>
                    <option value="Rainfed">Rainfed</option>
                    <option value="Drip">Drip</option>
                    <option value="Sprinkler">Sprinkler</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Current crop</label>
                  <input
                    name="currentCrop"
                    value={form.currentCrop}
                    onChange={handleChange}
                    required
                    className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Crop growth stage</label>
                <select
                  name="cropStage"
                  value={form.cropStage}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                >
                  <option value="Sowing">Sowing</option>
                  <option value="Germination">Germination</option>
                  <option value="Vegetative">Vegetative</option>
                  <option value="Flowering">Flowering</option>
                  <option value="Harvesting">Harvesting</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">Preferred language</label>
                <select
                  name="language"
                  value={form.language}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-stone-300 bg-transparent p-3 dark:border-stone-700"
                >
                  <option value="hi">Hindi</option>
                  <option value="en">English</option>
                </select>
              </div>
            </>
          )}

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-emerald-600 p-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : isRegistering
                ? 'Create account'
                : 'Login'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-600 dark:text-stone-300">
          {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setError('');
              setIsRegistering((previous) => !previous);
            }}
            className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            {isRegistering ? 'Login' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  );
};
