import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', bio: '' });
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

    // Client checks
    if (!form.name || !form.email || !form.password) {
      setErrorMsg('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    if (form.password.length < 6) {
      setFieldErrors({ password: 'Password must be at least 6 characters long.' });
      setLoading(false);
      return;
    }

    const result = await register(form.name, form.email, form.password, form.bio);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setErrorMsg(result.message);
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
        <h2 className="text-2xl font-extrabold text-white">Create Account</h2>
        <p className="text-xs text-dark-muted">Join the developer AI prompt library</p>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        {errorMsg && !Object.keys(fieldErrors).length && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl text-center">
            {errorMsg}
          </div>
        )}

        <Input
          label="Full Name"
          name="name"
          type="text"
          placeholder="Alice Miller"
          value={form.name}
          onChange={handleInput}
          error={fieldErrors.name}
          required
        />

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
          placeholder="Minimum 6 characters"
          value={form.password}
          onChange={handleInput}
          error={fieldErrors.password}
          required
        />

        <div className="flex flex-col gap-1.5 w-full">
          <label htmlFor="bio" className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
            Short Bio (Optional)
          </label>
          <textarea
            id="bio"
            name="bio"
            placeholder="Tell us what templates you build..."
            value={form.bio}
            onChange={handleInput}
            className="w-full px-4 py-3 text-sm bg-dark-bg border border-dark-border text-gray-100 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 placeholder-dark-muted transition duration-200 resize-none h-20"
          />
        </div>

        <Button type="submit" className="w-full mt-2" loading={loading}>
          Register
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-dark-muted font-medium">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-bold transition">
          Sign in
        </Link>
      </div>
    </Card>
  );
}
