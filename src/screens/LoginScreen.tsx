import React, { useState } from 'react';
import { AlertCircle, Bus, Eye, EyeOff, Loader2, Lock, Mail, MapPin, ShieldCheck } from 'lucide-react';
import { ParkpalLogo } from '../components/ParkpalLogo';
import { validateLoginInputs } from '../utils/validation';

interface LoginScreenProps {
  defaultEmail?: string;
  onLoginSuccess: (email: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  defaultEmail = '',
  onLoginSuccess,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateLoginInputs(email, password);
    setEmailError(validation.emailError);
    setPasswordError(validation.passwordError);

    if (!validation.valid) {
      return;
    }

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(email.trim());
    }, 350);
  };

  const handleUseDemoAccount = () => {
    setEmail('commuter@parkpal.app');
    setPassword('parkpal123');
    setEmailError(undefined);
    setPasswordError(undefined);
  };

  return (
    <div className="min-h-screen bg-[#F7FAFA] flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Brand Panel on Desktop / Compact Header Banner on Mobile */}
      <div className="lg:col-span-5 bg-gradient-to-br from-[#008C8C] to-[#006666] text-white px-6 py-10 lg:px-12 lg:py-16 flex flex-col justify-between">
        <div>
          <ParkpalLogo size="lg" showTagline inverted />

          <div className="mt-8 lg:mt-14 max-w-md">
            <h1 className="font-display text-[24px] lg:text-[32px] font-bold leading-snug text-white">
              Plan city bus journeys with clarity.
            </h1>
            <p className="mt-3 text-sm lg:text-base text-[#E6F5F3] leading-relaxed">
              Look up demonstration bus routes, inspect every intermediate stop, calculate sample
              ticket fares, and keep your daily commutes saved offline.
            </p>
          </div>
        </div>

        <div className="hidden lg:block mt-12">
          <div className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-3xl p-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-medium text-[#E6F5F3]">
              <span className="flex items-center gap-2">
                <Bus className="w-4 h-4" />
                <span>Sample Route 21</span>
              </span>
              <span className="font-mono tabular-nums">25 mins · ₹15</span>
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold text-white">
              <MapPin className="w-4 h-4 shrink-0 text-[#E6F5F3]" />
              <span>Central Bus Stand</span>
              <span className="text-[#E6F5F3]" aria-hidden="true">→</span>
              <span>City Railway Station</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <main className="lg:col-span-7 flex-1 flex flex-col items-center justify-center px-5 py-8 sm:px-8 lg:px-14">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#D9E7E5] shadow-sm p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="font-display text-[24px] font-bold text-[#202B2B]">
              Welcome Back!
            </h2>
            <p className="text-sm text-[#718080] mt-1">
              Login to plan your next journey.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email Field */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#202B2B] mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#718080] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(undefined);
                  }}
                  placeholder="commuter@parkpal.app"
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'login-email-error' : undefined}
                  className={`w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-2xl bg-[#F7FAFA] border text-sm text-[#202B2B] placeholder:text-[#718080]/70 focus:outline-none focus:ring-2 transition-colors ${
                    emailError
                      ? 'border-[#E05252] focus:ring-[#E05252]/25'
                      : 'border-[#D9E7E5] focus:border-[#008C8C] focus:ring-[#008C8C]/20'
                  }`}
                />
              </div>
              {emailError && (
                <p
                  id="login-email-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E05252]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{emailError}</span>
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-semibold text-[#202B2B] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#718080] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(undefined);
                  }}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'login-password-error' : undefined}
                  className={`w-full min-h-[48px] pl-10 pr-12 py-2.5 rounded-2xl bg-[#F7FAFA] border text-sm text-[#202B2B] placeholder:text-[#718080]/70 focus:outline-none focus:ring-2 transition-colors ${
                    passwordError
                      ? 'border-[#E05252] focus:ring-[#E05252]/25'
                      : 'border-[#D9E7E5] focus:border-[#008C8C] focus:ring-[#008C8C]/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center absolute right-1 top-1/2 -translate-y-1/2 rounded-xl text-[#718080] hover:text-[#006666] focus-visible:outline-2 focus-visible:outline-[#008C8C]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && (
                <p
                  id="login-password-error"
                  role="alert"
                  className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#E05252]"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{passwordError}</span>
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[48px] rounded-2xl bg-[#008C8C] hover:bg-[#006666] active:scale-[0.99] text-white font-semibold text-base flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-75 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Login</span>
              )}
            </button>

            {/* Demo Helper */}
            <div className="pt-2 border-t border-[#E6F0EE] flex items-center justify-between gap-3">
              <span className="text-xs text-[#718080] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#008C8C] shrink-0" aria-hidden="true" />
                <span>Offline demo sign-in</span>
              </span>
              <button
                type="button"
                onClick={handleUseDemoAccount}
                className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold text-[#008C8C] hover:bg-[#E6F5F3] transition-colors whitespace-nowrap"
              >
                Fill Demo Credentials
              </button>
            </div>
          </form>
        </div>

        <footer className="mt-6 text-center">
          <p className="text-xs font-medium text-[#718080] tracking-wide">
            Travel Smart. Travel Easy.
          </p>
        </footer>
      </main>
    </div>
  );
};
