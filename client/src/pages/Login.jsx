import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    setErrorMsg('');
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});
    setErrorMsg('');

    // Pre-submit simple client checks
    if (!form.email || !form.password) {
      setErrorMsg('Please enter both email and password.');
      setLoading(false);
      return;
    }

    const result = await login(form.email, form.password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setErrorMsg(result.message);
      // Map API payload field validations if present
      if (result.errors && result.errors.length > 0) {
        const errorMap = {};
        result.errors.forEach((err) => {
          errorMap[err.path || err.param] = err.msg;
        });
        setFieldErrors(errorMap);
      }
      setLoading(false);
    }
  };

  return (
    <Card className="p-8 border-dark-border/80 shadow-2xl relative bg-dark-card/90 backdrop-blur-sm">
      <div className="text-center space-y-2 mb-6">
        <Link to="/" className="text-3xl">⚡</Link>
        <h2 className="text-2xl font-extrabold text-white">Welcome Back</h2>
        <p className="text-xs text-dark-muted">Sign in to manage your AI prompt templates</p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        {errorMsg && !Object.keys(fieldErrors).length && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl text-center">
            {errorMsg}
          </div>
        )}

        <Input
          label="Email Address"
          name="email"
          type="email"
          placeholder="email@prompthub.ai"
          value={form.email}
          onChange={handleInput}
          error={fieldErrors.email}
          required
        />

        <Input
          label="Password"
          name="password"
          type="password"
          placeholder="••••••••"
          value={form.password}
          onChange={handleInput}
          error={fieldErrors.password}
          required
        />

        <Button type="submit" className="w-full mt-2" loading={loading}>
          Sign In
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-dark-muted font-medium">
        Don't have an account?{' '}
        <Link to="/register" className="text-brand-400 hover:text-brand-300 font-bold transition">
          Create account
        </Link>
      </div>
    </Card>
  );
}
