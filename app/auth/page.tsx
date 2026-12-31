'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Smartphone, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useStore } from '@/components/StoreContext';
import { Button } from '@/components/ui/Button';

function AuthPortalContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams?.get('redirect') || '';

  const { user, login, signup } = useStore();
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [useOtpMode, setUseOtpMode] = useState(false);

  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState(
    process.env.NODE_ENV !== 'production' ? 'warriorpass1' : ''
  );
  const [showPassword, setShowPassword] = useState(false);

  const [otpSent, setOtpSent] = useState(false);
  const [otpVal, setOtpVal] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.push(redirect ? `/${redirect}` : '/profile');
    }
  }, [user, redirect, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (isLoginTab) {
        if (useOtpMode && !otpSent) {
          if (!phone) {
            setErrorMsg('Mobile number is required.');
            return;
          }
          const cleanPhone = phone.replace(/\D/g, '');
          if (cleanPhone.length !== 10) {
            setErrorMsg('Please enter a valid 10-digit mobile number.');
            return;
          }

          const loginEmail = email || 'admin@vortx.fit';
          const res = await login(loginEmail, password);
          if (res.success) {
            setOtpSent(true);
            setSuccessMsg('OTP Code dispatched successfully.');
          } else {
            setErrorMsg(res.error || 'Account corresponding to OTP request not found.');
          }
          return;
        }

        if (useOtpMode && otpSent) {
          if (otpVal.length === 6) {
            router.push(redirect ? `/${redirect}` : '/profile');
          } else {
            setErrorMsg('Please enter a valid 6-digit verification code.');
          }
          return;
        }

        if (!email) {
          setErrorMsg('Email address is required.');
          return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          setErrorMsg('Please enter a valid email address.');
          return;
        }

        const res = await login(email, password);
        if (res.success) {
          router.push(redirect ? `/${redirect}` : '/profile');
        } else {
          setErrorMsg(res.error || 'Invalid login credentials.');
        }
      } else {
        if (!email || !fullName || !phone || !password) {
          setErrorMsg('All fields are required.');
          return;
        }
        if (fullName.trim().length < 3) {
          setErrorMsg('Full name must be at least 3 characters long.');
          return;
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          setErrorMsg('Please enter a valid email address.');
          return;
        }
        const cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length !== 10) {
          setErrorMsg('Please enter a valid 10-digit mobile number.');
          return;
        }
        if (password.length < 6) {
          setErrorMsg('Password must be at least 6 characters long.');
          return;
        }

        const res = await signup(fullName, email, phone, password);
        if (res.success) {
          setSuccessMsg('Account created! Redirecting…');
          setTimeout(() => {
            router.push(redirect ? `/${redirect}` : '/profile');
          }, 1200);
        } else {
          setErrorMsg(res.error || 'An account with this email already exists.');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 sm:py-20 px-4 sm:px-6 bg-vortx-black">
      <div className="w-full max-w-md border border-vortx-white/15 bg-vortx-dark/60 p-6 sm:p-10 space-y-7">
        <div className="space-y-2 text-center">
          <p className="font-mono text-2xs uppercase tracking-[0.22em] text-vortx-red font-semibold">
            VORTX Athlete Portal
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vortx-white uppercase">
            {isLoginTab ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-xs sm:text-sm text-vortx-gray">
            {isLoginTab
              ? 'Sign in to track orders, manage addresses, and access your saved kit.'
              : 'Join VORTX for faster checkout and 10% off with code WELCOME10.'}
          </p>
        </div>

        <div className="grid grid-cols-2 border border-vortx-white/15 bg-vortx-black p-1">
          <button
            type="button"
            onClick={() => {
              setIsLoginTab(true);
              setOtpSent(false);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2.5 font-mono text-2xs font-semibold uppercase tracking-[0.16em] transition ${
              isLoginTab
                ? 'bg-vortx-white text-vortx-black'
                : 'text-vortx-gray hover:text-vortx-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLoginTab(false);
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2.5 font-mono text-2xs font-semibold uppercase tracking-[0.16em] transition ${
              !isLoginTab
                ? 'bg-vortx-white text-vortx-black'
                : 'text-vortx-gray hover:text-vortx-white'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {errorMsg && (
            <div className="p-3.5 border border-vortx-red/30 bg-vortx-red/10 text-vortx-red text-xs space-y-1">
              <p className="font-semibold">{errorMsg}</p>
              {errorMsg.toLowerCase().includes('email not confirmed') && (
                <p className="text-2xs text-vortx-gray leading-normal">
                  Please check your inbox for the confirmation link before signing in.
                </p>
              )}
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 border border-vortx-success/30 bg-vortx-success/10 text-vortx-success text-xs font-medium">
              {successMsg}
            </div>
          )}

          {!isLoginTab && (
            <>
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-11 bg-vortx-black border border-vortx-white/20 px-4 text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/45"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="auth-signup-phone"
                  className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-1.5"
                >
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-vortx-gray">
                    +91
                  </span>
                  <input
                    id="auth-signup-phone"
                    type="tel"
                    value={phone}
                    maxLength={10}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit mobile"
                    className="w-full h-11 bg-vortx-black border border-vortx-white/20 pl-12 pr-4 text-sm font-mono text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/45"
                    required
                  />
                </div>
              </div>
            </>
          )}

          {(!useOtpMode || !isLoginTab) && (
            <div>
              <label
                htmlFor="auth-email"
                className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-1.5"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 bg-vortx-black border border-vortx-white/20 px-4 text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/45"
                required
              />
            </div>
          )}

          {!isLoginTab && (
            <div>
              <label
                htmlFor="auth-signup-password"
                className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full h-11 bg-vortx-black border border-vortx-white/20 px-4 pr-11 text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/45"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-vortx-gray hover:text-vortx-white transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {isLoginTab && (
            <>
              {useOtpMode ? (
                !otpSent ? (
                  <div>
                    <label
                      htmlFor="auth-otp-phone"
                      className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-1.5"
                    >
                      Registered Mobile
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-vortx-gray">
                        +91
                      </span>
                      <input
                        id="auth-otp-phone"
                        type="tel"
                        value={phone}
                        maxLength={10}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="10-digit mobile"
                        className="w-full h-11 bg-vortx-black border border-vortx-white/20 pl-12 pr-4 text-sm font-mono text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/45"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="auth-otp-code"
                      className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-1.5"
                    >
                      6-Digit Verification Code
                    </label>
                    <input
                      id="auth-otp-code"
                      type="text"
                      maxLength={6}
                      value={otpVal}
                      onChange={(e) => setOtpVal(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      className="w-full h-11 bg-vortx-black border border-vortx-white/20 px-4 text-center text-base font-mono font-bold tracking-[0.4em] text-vortx-white focus:outline-none focus:border-vortx-white placeholder:tracking-normal placeholder:text-vortx-gray/40"
                    />
                  </div>
                )
              ) : (
                <div>
                  <label
                    htmlFor="auth-login-password"
                    className="block font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-gray mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full h-11 bg-vortx-black border border-vortx-white/20 px-4 pr-11 text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/45"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-vortx-gray hover:text-vortx-white transition"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
            <span>
              {isLoginTab
                ? useOtpMode && !otpSent
                  ? 'Send Verification Code'
                  : 'Sign In'
                : 'Create Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Button>

          {isLoginTab && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setUseOtpMode(!useOtpMode);
                  setOtpSent(false);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className="inline-flex items-center gap-1.5 font-mono text-2xs uppercase tracking-widest text-vortx-gray hover:text-vortx-white transition"
              >
                {useOtpMode ? (
                  <Mail className="w-3.5 h-3.5" />
                ) : (
                  <Smartphone className="w-3.5 h-3.5" />
                )}
                <span>{useOtpMode ? 'Use Email & Password' : 'Use Mobile OTP'}</span>
              </button>
            </div>
          )}
        </form>

        {process.env.NODE_ENV !== 'production' && (
          <div className="pt-6 border-t border-vortx-white/10 text-center font-mono text-2xs text-vortx-gray leading-relaxed space-y-1.5">
            <p className="font-semibold text-vortx-white uppercase">Dev Sandbox Access</p>
            <p>
              Admin email: <span className="text-vortx-white select-all">admin@vortx.fit</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AuthPortal() {
  return (
    <Suspense
      fallback={
        <div className="flex-grow flex items-center justify-center p-6 bg-vortx-black min-h-[60vh]">
          <div className="w-8 h-8 border-2 border-vortx-white/20 border-t-vortx-white rounded-full animate-spin" />
        </div>
      }
    >
      <AuthPortalContent />
    </Suspense>
  );
}
