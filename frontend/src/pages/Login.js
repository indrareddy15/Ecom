import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-luxury-cream flex items-center justify-center px-6 py-24">
      <div className="max-w-md w-full bg-white border border-luxury-black/10 p-12">
        <div className="text-center mb-12">
          <h1 className="font-playfair text-5xl text-luxury-black mb-3">Sign In</h1>
          <p className="font-manrope text-sm text-luxury-black/60 uppercase tracking-[0.2em]">Welcome Back</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8" data-testid="login-form">
          <div>
            <Input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="rounded-none border-0 border-b border-luxury-black/20 bg-transparent px-0 py-3 font-manrope text-base focus-visible:ring-0 focus-visible:border-luxury-black"
              data-testid="login-email-input"
            />
          </div>

          <div>
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="rounded-none border-0 border-b border-luxury-black/20 bg-transparent px-0 py-3 font-manrope text-base focus-visible:ring-0 focus-visible:border-luxury-black"
              data-testid="login-password-input"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-luxury-black text-white rounded-none px-8 py-6 hover:bg-luxury-black/90 font-manrope font-bold uppercase tracking-[0.2em] text-xs"
            data-testid="login-submit-button"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-8 text-center">
          <p className="font-manrope text-sm text-luxury-black/60">
            Don't have an account?{' '}
            <Link to="/register" className="text-luxury-black underline underline-offset-4" data-testid="register-link">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
