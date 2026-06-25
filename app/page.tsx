'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import ElectricCard from '@/components/login/ElectricCard';
import Hyperspeed from '@/components/login/Hyperspeed';
import { hyperspeedPresets } from '@/components/login/hyperspeedPresets';

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isFocused, setIsFocused] = useState({
    email: false,
    password: false,
    name: false,
    confirmPassword: false
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      console.log('Login attempt:', { email, password });
      // Redirect to dashboard on successful login
      router.push('/dashboard');
    } else {
      console.log('Sign up attempt:', { name, email, password, confirmPassword });
      // For now, also redirect to dashboard on signup
      router.push('/dashboard');
    }
  };

  const toggleView = () => {
    setIsLogin(!isLogin);
    // Reset form states when switching
    setEmail('');
    setPassword('');
    setName('');
    setConfirmPassword('');
    setIsFocused({
      email: false,
      password: false,
      name: false,
      confirmPassword: false
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{
        background: '#000000'
      }}
    >
      {/* Hyperspeed 3D Background */}
      <Hyperspeed effectOptions={hyperspeedPresets.one} />

      {/* Fallback gradient background */}
      <div className="absolute inset-0" style={{
        background: 'radial-gradient(ellipse at center, rgba(10, 10, 10, 0.5) 0%, rgba(0, 0, 0, 1) 100%)',
        zIndex: 0
      }} />

      {/* Brand Logo */}
      <div className="absolute top-4 left-2 z-50">
        <div
          className="px-8 py-4 rounded-2xl flex items-center gap-4"
          style={{
            // Background removed for transparent look
          }}
        >
          {/* Logo SVG */}
          <svg width="42" height="42" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-[0_0_10px_rgba(208,0,255,0.5)]">
            <path d="M12 22C12 22 20 18 20 12V5L12 2L4 5V12C4 18 12 22 12 22Z" stroke="#d000ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M9 12L11 14L15 10" stroke="#d000ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>

          <h2 className="text-5xl md:text-6xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-[#d000ff] drop-shadow-[0_0_25px_rgba(208,0,255,0.6)]"
            style={{
              fontFamily: 'var(--font-audiowide), cursive',
              transform: 'skewX(-5deg)'
            }}>
            AuthentIQ
          </h2>
        </div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10 scale-90 md:scale-100">
        <ElectricCard
          color="#00E5FF"
          speed={1}
          chaos={0.12}
          borderRadius={24}
        >
          {/* Top Badge */}
          <div className="flex justify-center mb-4">
            <div
              className="inline-block px-3 py-1.5 text-xs font-medium tracking-wider"
              style={{
                background: 'rgba(255,255,255,0.08)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                borderRadius: '999px',
                color: '#F8FAFC',
                border: '1px solid rgba(255,255,255,0.08)'
              }}
            >
              {isLogin ? 'LOGIN' : 'SIGN UP'}
            </div>
          </div>

          {/* Heading */}
          <h1 className="text-[28px] font-semibold text-[#F8FAFC] mb-2 text-center">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>

          {/* Subtext */}
          <p className="text-sm text-[#94A3B8] mb-6 text-center">
            {isLogin ? 'Sign in to continue to your dashboard.' : 'Enter your details to get started.'}
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Name Input (Sign Up Only) */}
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => setIsFocused({ ...isFocused, name: true })}
                  onBlur={() => setIsFocused({ ...isFocused, name: false })}
                  className="w-full h-12 px-3.5 rounded-xl text-[#F8FAFC] placeholder-[#64748B] outline-none transition-all duration-200"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    border: isFocused.name
                      ? '1px solid #00E5FF'
                      : '1px solid rgba(255,255,255,0.08)',
                    boxShadow: isFocused.name
                      ? '0 0 0 2px rgba(0,229,255,0.3)'
                      : 'none'
                  }}
                />
              </motion.div>
            )}

            {/* Email Input */}
            <div>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setIsFocused({ ...isFocused, email: true })}
                onBlur={() => setIsFocused({ ...isFocused, email: false })}
                className="w-full h-12 px-3.5 rounded-xl text-[#F8FAFC] placeholder-[#64748B] outline-none transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: isFocused.email
                    ? '1px solid #00E5FF'
                    : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: isFocused.email
                    ? '0 0 0 2px rgba(0,229,255,0.3)'
                    : 'none'
                }}
              />
            </div>

            {/* Password Input */}
            <div>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setIsFocused({ ...isFocused, password: true })}
                onBlur={() => setIsFocused({ ...isFocused, password: false })}
                className="w-full h-12 px-3.5 rounded-xl text-[#F8FAFC] placeholder-[#64748B] outline-none transition-all duration-200"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(10px)',
                  WebkitBackdropFilter: 'blur(10px)',
                  border: isFocused.password
                    ? '1px solid #FF10F0'
                    : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: isFocused.password
                    ? '0 0 0 2px rgba(255,16,240,0.3)'
                    : 'none'
                }}
              />
            </div>

            {/* Confirm Password Input (Sign Up Only) */}
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onFocus={() => setIsFocused({ ...isFocused, confirmPassword: true })}
                  onBlur={() => setIsFocused({ ...isFocused, confirmPassword: false })}
                  className="w-full h-12 px-3.5 rounded-xl text-[#F8FAFC] placeholder-[#64748B] outline-none transition-all duration-200"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    border: isFocused.confirmPassword
                      ? '1px solid #FF10F0'
                      : '1px solid rgba(255,255,255,0.08)',
                    boxShadow: isFocused.confirmPassword
                      ? '0 0 0 2px rgba(255,16,240,0.3)'
                      : 'none'
                  }}
                />
              </motion.div>
            )}

            {/* Submit Button */}
            <motion.button
              type="submit"
              whileHover={{
                filter: 'brightness(1.1)',
                y: -2
              }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="w-full h-[52px] rounded-[14px] font-semibold text-[#111827] mt-2"
              style={{
                background: 'linear-gradient(90deg, #00E5FF 0%, #FF10F0 100%)',
                boxShadow: '0 0 15px rgba(0, 229, 255, 0.5)',
                color: '#ffffff',
                textShadow: '0 1px 2px rgba(0,0,0,0.2)'
              }}
            >
              {isLogin ? 'Sign In' : 'Sign Up'}
            </motion.button>
          </form>

          {/* Footer Text */}
          <p className="text-center text-[13px] text-[#94A3B8] mt-5">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span
              onClick={toggleView}
              className="cursor-pointer hover:underline"
              style={{ color: '#00E5FF' }}
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </span>
          </p>
        </ElectricCard>
      </div>
    </motion.div>
  );
}
