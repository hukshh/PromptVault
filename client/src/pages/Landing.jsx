import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import Button from '../components/Button';
import Card from '../components/Card';
import Spinner from '../components/Spinner';
import { Zap, Copy, Bookmark, MessageSquare, ArrowRight, Star, Heart, CheckCircle2 } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLandingData = async () => {
      try {
        const [catRes, promptRes] = await Promise.all([
          api.get('/api/categories'),
          api.get('/api/prompts?limit=3')
        ]);
        
        if (catRes.data && catRes.data.success) {
          setCategories(catRes.data.data.categories.slice(0, 4));
        }
        if (promptRes.data && promptRes.data.success) {
          setTrending(promptRes.data.data.prompts.slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load landing page data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadLandingData();
  }, []);

  return (
    <div className="space-y-24 py-6 md:py-12">
      
      {/* 1. HERO SECTION */}
      <section className="relative flex flex-col items-center text-center max-w-4xl mx-auto space-y-8 pt-8 md:pt-16">
        <div className="absolute top-[-30%] w-[70%] h-[50%] rounded-full bg-brand-500/10 blur-[120px] pointer-events-none"></div>
        
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/20">
          <Zap className="w-3.5 h-3.5" /> Next-Gen AI Prompt Marketplace
        </span>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Unlock High-Performance <br />
          <span className="bg-gradient-to-r from-brand-400 via-purple-500 to-fuchsia-500 bg-clip-text text-transparent">
            AI Prompt Templates
          </span>
        </h1>

        <p className="text-base sm:text-lg text-dark-muted max-w-2xl leading-relaxed">
          Discover, test, organize, and share vetted prompt templates for ChatGPT, Midjourney, and LLMs. Accelerate your productivity with our 3NF-optimized database hub.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
          <Button size="lg" onClick={() => navigate('/marketplace')}>
            Explore Marketplace <ArrowRight className="w-4.5 h-4.5 ml-2" />
          </Button>
          <Button size="lg" variant="secondary" onClick={() => navigate('/register')}>
            Create Free Account
          </Button>
        </div>
      </section>

      {/* 2. FEATURES SECTION */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-extrabold text-white">Platform Features</h2>
          <p className="text-dark-muted max-w-xl mx-auto text-sm">
            Everything you need to discover, copy, customize, and maintain high-fidelity prompt structures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hoverEffect className="space-y-4">
            <div className="p-3 bg-brand-500/10 text-brand-400 border border-brand-500/20 w-fit rounded-xl">
              <Copy className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-100">Instant Template Copies</h3>
            <p className="text-sm text-dark-muted">
              Copy vetted prompt structures directly into your clipboard with a single click, ready for execution in LLM chats.
            </p>
          </Card>

          <Card hoverEffect className="space-y-4">
            <div className="p-3 bg-brand-500/10 text-brand-400 border border-brand-500/20 w-fit rounded-xl">
              <Bookmark className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-100">Personal Bookmarks</h3>
            <p className="text-sm text-dark-muted">
              Organize favorite templates inside your private dashboard, accessible instantly whenever you need them.
            </p>
          </Card>

          <Card hoverEffect className="space-y-4">
            <div className="p-3 bg-brand-500/10 text-brand-400 border border-brand-500/20 w-fit rounded-xl">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-100">Collaborative Comments</h3>
            <p className="text-sm text-dark-muted">
              Discuss prompt variants, parameter structures, and optimizations directly with authors and engineers.
            </p>
          </Card>
        </div>
      </section>

      {/* 3. TRENDING PROMPTS PREVIEW */}
      <section className="space-y-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-white">Trending Prompts</h2>
            <p className="text-dark-muted text-sm mt-1">Discover popular prompts liked by our builder community.</p>
          </div>
          <Link to="/marketplace" className="text-sm font-semibold text-brand-400 hover:underline flex items-center gap-1">
            View all prompts <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <Spinner className="py-12" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trending.length > 0 ? (
              trending.map((prompt) => (
                <Card key={prompt.id} hoverEffect className="flex flex-col justify-between min-h-[220px]">
                  <div className="space-y-3">
                    <span className="inline-block text-[10px] uppercase font-bold tracking-wider text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full">
                      {prompt.category?.name || 'Category'}
                    </span>
                    <h3 className="text-lg font-bold text-gray-100 line-clamp-1">{prompt.title}</h3>
                    <p className="text-xs text-dark-muted line-clamp-3">{prompt.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-dark-border">
                    <span className="text-xs text-dark-muted font-medium">By {prompt.user?.name}</span>
                    <span className="flex items-center gap-1 text-xs text-brand-400 font-semibold">
                      <Heart className="w-3.5 h-3.5 fill-current" /> {prompt._count?.likes || 0}
                    </span>
                  </div>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12 bg-dark-card border border-dark-border rounded-2xl">
                <p className="text-sm text-dark-muted">No prompts uploaded yet. Be the first to create one!</p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 4. POPULAR CATEGORIES */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-extrabold text-white">Browse by Category</h2>
          <p className="text-dark-muted max-w-xl mx-auto text-sm">
            Quickly filter prompt structures across domain categories.
          </p>
        </div>

        {loading ? (
          <Spinner className="py-8" />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/marketplace?categoryId=${cat.id}`}
                className="flex flex-col items-center text-center p-6 bg-dark-card border border-dark-border rounded-2xl hover:border-brand-500/40 transition duration-300 group"
              >
                <span className="text-3xl mb-3">📁</span>
                <h4 className="text-sm font-bold text-gray-200 group-hover:text-brand-400 transition">
                  {cat.name}
                </h4>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 5. TESTIMONIALS */}
      <section className="space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-extrabold text-white">What Builders Say</h2>
          <p className="text-dark-muted max-w-xl mx-auto text-sm">
            Accelerating developer workflows across top technology departments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="space-y-4 bg-dark-card/50">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4.5 h-4.5 fill-current" />)}
            </div>
            <p className="text-xs text-gray-300 italic leading-relaxed">
              "The React Tailwind component prompts are outstanding. Copying structures is seamless and saved our front-end team hours of layout drafting."
            </p>
            <div className="pt-2 border-t border-dark-border">
              <p className="text-xs font-bold text-gray-200">Sarah Jenkins</p>
              <p className="text-[10px] text-dark-muted">Lead Developer at TechFlow</p>
            </div>
          </Card>

          <Card className="space-y-4 bg-dark-card/50">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4.5 h-4.5 fill-current" />)}
            </div>
            <p className="text-xs text-gray-300 italic leading-relaxed">
              "Highly normalized DB metrics means page queries execute fast. The structure is extremely clean, makes a perfect reference for DBMS courses."
            </p>
            <div className="pt-2 border-t border-dark-border">
              <p className="text-xs font-bold text-gray-200">Marcus Sterling</p>
              <p className="text-[10px] text-dark-muted">Database Architect</p>
            </div>
          </Card>

          <Card className="space-y-4 bg-dark-card/50">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4.5 h-4.5 fill-current" />)}
            </div>
            <p className="text-xs text-gray-300 italic leading-relaxed">
              "Midjourney photorealistic prompts are perfect. Generating consistent asset dimensions has never been simpler."
            </p>
            <div className="pt-2 border-t border-dark-border">
              <p className="text-xs font-bold text-gray-200">Elena Rostova</p>
              <p className="text-[10px] text-dark-muted">UI/UX Designer</p>
            </div>
          </Card>
        </div>
      </section>

      {/* 6. CALL TO ACTION */}
      <section className="relative bg-gradient-to-r from-brand-900/40 to-purple-900/20 border border-brand-500/20 rounded-3xl p-8 md:p-16 text-center space-y-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.1),transparent_70%)] pointer-events-none"></div>
        <h2 className="text-3xl md:text-4xl font-extrabold text-white">Ready to Boost Your AI Workflow?</h2>
        <p className="text-sm text-dark-muted max-w-lg mx-auto">
          Create an account to upload prompts, write comments, like templates, and save bookmarks inside your personalized dashboard.
        </p>
        <div className="pt-4">
          <Button size="lg" onClick={() => navigate('/register')}>
            Sign Up Now - It's Free
          </Button>
        </div>
      </section>

    </div>
  );
}
