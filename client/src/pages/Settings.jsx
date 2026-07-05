import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export default function Settings() {
  const { user, verifyProfile } = useAuth();
  const { addToast } = useToast();

  const [form, setForm] = useState({ name: '', bio: '' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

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

    if (!form.name.trim()) {
      setErrorMsg('Name is required.');
      setLoading(false);
      return;
    }

    try {
      const res = await api.put('/api/auth/profile', {
        name: form.name.trim(),
        bio: form.bio.trim(),
      });

      if (res.data.success) {
        addToast('Profile updated successfully!', 'success');
        await verifyProfile(); // Refresh global auth state
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update profile.');
      if (err.response?.data?.errors && err.response.data.errors.length > 0) {
        const errorMap = {};
        err.response.data.errors.forEach((e) => {
          errorMap[e.path || e.param] = e.msg;
        });
        setFieldErrors(errorMap);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title="Account Settings"
        description="Update your public profile details and bio."
      />

      <Card className="p-8 border-dark-border/80 shadow-2xl bg-dark-card/90">
        
        {errorMsg && !Object.keys(fieldErrors).length && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl text-center mb-6">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-6">
          
          <Input
            label="Display Name"
            name="name"
            placeholder="Alice Miller"
            value={form.name}
            onChange={handleInput}
            error={fieldErrors.name}
            required
          />

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="bio" className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
              Profile Bio
            </label>
            <textarea
              id="bio"
              name="bio"
              placeholder="Describe your engineering role, model expertise, or prompts goals..."
              value={form.bio}
              onChange={handleInput}
              className="w-full px-4 py-3 text-sm bg-dark-bg border border-dark-border text-gray-100 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 placeholder-dark-muted transition duration-200 resize-none h-28"
            />
            {fieldErrors.bio && (
              <span className="text-xs text-rose-500 font-medium mt-0.5">{fieldErrors.bio}</span>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
            <Button type="submit" loading={loading}>
              Save Settings
            </Button>
          </div>

        </form>

      </Card>
    </div>
  );
}
