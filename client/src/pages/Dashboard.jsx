import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import Button from '../components/Button';
import PromptCard from '../components/PromptCard';
import EmptyState from '../components/EmptyState';
import { FileText, Heart, Bookmark, MessageSquare, Plus, ArrowRight, User } from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('my-prompts'); // 'my-prompts' or 'bookmarks'

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/api/auth/profile');
      if (res.data.success) {
        setProfile(res.data.data.user);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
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
        {error || 'Failed to resolve user profile.'}
      </div>
    );
  }

  const myPrompts = profile.prompts || [];
  const bookmarks = profile.bookmarks || [];
  // For likes count
  const likedCount = profile.likes?.length || 0;

  // Render recent activity items
  const recentActivity = [];
  if (myPrompts.length > 0) {
    myPrompts.slice(0, 3).forEach((p) => {
      recentActivity.push({
        type: 'create',
        text: `Created prompt template: "${p.title}"`,
        date: new Date(p.createdAt),
      });
    });
  }
  if (bookmarks.length > 0) {
    bookmarks.slice(0, 3).forEach((b) => {
      recentActivity.push({
        type: 'bookmark',
        text: `Bookmarked prompt: "${b.prompt?.title}"`,
        date: new Date(b.prompt?.createdAt || Date.now()),
      });
    });
  }
  recentActivity.sort((a, b) => b.date - a.date);

  return (
    <div className="space-y-8">
      
      <PageHeader
        title="Creator Dashboard"
        description="Monitor template statistics, access bookmarked prompts, and manage your portfolio creations."
      >
        <Button size="sm" onClick={() => navigate('/create-prompt')}>
          <Plus className="w-4.5 h-4.5 mr-1.5" /> Share Prompt
        </Button>
      </PageHeader>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        <Card className="flex items-center gap-4 p-5 border-dark-border/80">
          <div className="p-3 bg-brand-500/10 text-brand-400 border border-brand-500/20 rounded-xl">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-dark-muted">My Prompts</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">{myPrompts.length}</h3>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-5 border-dark-border/80">
          <div className="p-3 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-xl">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-dark-muted">Likes Given</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">{likedCount}</h3>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-5 border-dark-border/80">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-dark-muted">Bookmarks</p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">{bookmarks.length}</h3>
          </div>
        </Card>

        <Card className="flex items-center gap-4 p-5 border-dark-border/80">
          <div className="p-3 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-xl">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-wider text-dark-muted">Membership</p>
            <h3 className="text-sm font-bold text-gray-200 mt-2">Active Creator</h3>
          </div>
        </Card>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Prompts Listing and Bookmarks tabs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tabs bar */}
          <div className="flex border-b border-dark-border gap-6">
            <button
              onClick={() => setActiveTab('my-prompts')}
              className={`pb-3 text-sm font-bold tracking-wider transition ${
                activeTab === 'my-prompts'
                  ? 'border-b-2 border-brand-500 text-brand-400'
                  : 'text-dark-muted hover:text-gray-200'
              }`}
            >
              My Prompts ({myPrompts.length})
            </button>
            <button
              onClick={() => setActiveTab('bookmarks')}
              className={`pb-3 text-sm font-bold tracking-wider transition ${
                activeTab === 'bookmarks'
                  ? 'border-b-2 border-brand-500 text-brand-400'
                  : 'text-dark-muted hover:text-gray-200'
              }`}
            >
              Saved Bookmarks ({bookmarks.length})
            </button>
          </div>

          {/* Tab contents grid */}
          <div className="space-y-4">
            {activeTab === 'my-prompts' ? (
              myPrompts.length > 0 ? (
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
              )
            ) : (
              bookmarks.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-200">
                  {bookmarks.map((b) => (
                    b.prompt && <PromptCard key={b.id} prompt={b.prompt} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No bookmarked prompts"
                  description="Browse the marketplace and bookmark templates you want to use later."
                  actionLink="/marketplace"
                  actionText="Explore Marketplace"
                />
              )
            )}
          </div>

        </div>

        {/* Right Side: Recent Activity Timeline */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-5 space-y-6 border-dark-border/80">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-300 pb-3 border-b border-dark-border">
              Recent Activity
            </h3>

            {recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.slice(0, 5).map((act, index) => (
                  <div key={index} className="flex gap-3 text-xs leading-relaxed border-l-2 border-dark-border pl-4 pb-2 relative">
                    <div className="absolute left-[-5px] top-1.5 w-2 h-2 rounded-full bg-brand-500"></div>
                    <div className="space-y-0.5">
                      <p className="text-gray-200 font-medium">{act.text}</p>
                      <p className="text-[10px] text-dark-muted font-semibold">
                        {act.date.toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center bg-dark-bg/60 border border-dark-border/40 rounded-xl">
                <p className="text-xs text-dark-muted">No recent activity logged.</p>
              </div>
            )}
          </Card>
        </div>

      </div>

    </div>
  );
}
