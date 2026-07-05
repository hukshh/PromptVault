import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import PromptCard from '../components/PromptCard';
import EmptyState from '../components/EmptyState';
import { Calendar, User, Mail, Compass } from 'lucide-react';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/api/auth/profile');
        if (res.data.success) {
          setProfile(res.data.data.user);
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-xl text-center">
        {error || 'Failed to load profile details.'}
      </div>
    );
  }

  const myPrompts = profile.prompts || [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="My Profile"
        description="Public profile details and created prompt portfolio cards."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column - Creator profile stats */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 space-y-6 border-dark-border/80 text-center">
            
            <div className="mx-auto w-20 h-20 rounded-full bg-brand-600 flex items-center justify-center text-3xl font-extrabold text-white uppercase border border-dark-border shadow-inner">
              {profile.name.charAt(0)}
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-white">{profile.name}</h2>
              <p className="text-xs text-dark-muted font-medium">Prompt Engineer</p>
            </div>

            {profile.bio && (
              <p className="text-xs text-dark-muted italic bg-dark-bg/60 border border-dark-border/50 p-4 rounded-xl leading-relaxed">
                "{profile.bio}"
              </p>
            )}

            <div className="pt-6 border-t border-dark-border/80 flex flex-col gap-3 text-left">
              <div className="flex items-center gap-2.5 text-xs text-dark-muted">
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <span className="truncate max-w-[190px]">{profile.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-dark-muted">
                <Calendar className="w-4 h-4 text-brand-400 shrink-0" />
                <span>Joined {new Date(profile.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

          </Card>
        </div>

        {/* Right column - Created Prompts list */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-brand-400" /> Prompts Portfolio ({myPrompts.length})
          </h3>

          {myPrompts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-200">
              {myPrompts.map((prompt) => (
                <PromptCard key={prompt.id} prompt={{ ...prompt, user: profile }} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No prompts shared yet"
              description="Share your first engineered prompt template with the PromptHub community!"
              actionLink="/create-prompt"
              actionText="Share Prompt"
            />
          )}
        </div>

      </div>
    </div>
  );
}
