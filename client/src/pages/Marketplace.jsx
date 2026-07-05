import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import PromptCard from '../components/PromptCard';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import Card from '../components/Card';
import { Search, RotateCcw, SlidersHorizontal, Tag, Filter } from 'lucide-react';

export default function Marketplace() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Search & Filter parameters
  const searchQuery = searchParams.get('search') || '';
  const categoryFilter = searchParams.get('categoryId') || '';
  const tagFilter = searchParams.get('tag') || '';
  const pageParam = parseInt(searchParams.get('page') || '1', 10);

  // States
  const [prompts, setPrompts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [totalPrompts, setTotalPrompts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Local inputs
  const [searchField, setSearchField] = useState(searchQuery);

  // Sync search input with query changes
  useEffect(() => {
    setSearchField(searchQuery);
  }, [searchQuery]);

  // Load Filters static lists (categories & tags)
  useEffect(() => {
    const loadFilters = async () => {
      try {
        const [catRes, tagRes] = await Promise.all([
          api.get('/api/categories'),
          api.get('/api/tags')
        ]);
        if (catRes.data.success) setCategories(catRes.data.data.categories);
        if (tagRes.data.success) setTags(tagRes.data.data.tags);
      } catch (err) {
        console.error('Failed to load filters list:', err.message);
      }
    };
    loadFilters();
  }, []);

  // Query prompts list on filters change
  useEffect(() => {
    const fetchPrompts = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = {
          page: pageParam,
          limit: 9,
        };
        if (searchQuery) params.search = searchQuery;
        if (categoryFilter) params.categoryId = categoryFilter;
        if (tagFilter) params.tag = tagFilter;

        const res = await api.get('/api/prompts', { params });
        if (res.data.success) {
          setPrompts(res.data.data.prompts);
          setTotalPrompts(res.data.data.total);
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to query prompts.');
      } finally {
        setLoading(false);
      }
    };

    fetchPrompts();
  }, [searchQuery, categoryFilter, tagFilter, pageParam]);

  // Handle Search Input dispatch
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams((prev) => {
      if (searchField.trim()) {
        prev.set('search', searchField.trim());
      } else {
        prev.delete('search');
      }
      prev.set('page', '1');
      return prev;
    });
  };

  const handleCategorySelect = (id) => {
    setSearchParams((prev) => {
      if (id) {
        prev.set('categoryId', id);
      } else {
        prev.delete('categoryId');
      }
      prev.set('page', '1');
      return prev;
    });
  };

  const handleTagSelect = (name) => {
    setSearchParams((prev) => {
      if (name) {
        prev.set('tag', name);
      } else {
        prev.delete('tag');
      }
      prev.set('page', '1');
      return prev;
    });
  };

  const handlePageChange = (newPage) => {
    setSearchParams((prev) => {
      prev.set('page', newPage.toString());
      return prev;
    });
  };

  const resetFilters = () => {
    setSearchField('');
    setSearchParams({});
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Prompts Marketplace"
        description="Search, filter, and discover engineered prompts across various frameworks."
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters Panel - Desktop Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          
          <Card className="p-5 space-y-6 border-dark-border/80">
            <div className="flex items-center justify-between pb-3 border-b border-dark-border">
              <span className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-gray-200">
                <SlidersHorizontal className="w-4 h-4 text-brand-400" /> Filters
              </span>
              {(searchQuery || categoryFilter || tagFilter) && (
                <button
                  onClick={resetFilters}
                  className="text-[10px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 transition"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            {/* Category Select Sidebar */}
            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-300">
                <Filter className="w-3.5 h-3.5 text-brand-400" /> Categories
              </span>
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => handleCategorySelect('')}
                  className={`w-full text-left px-3 py-2 text-xs rounded-xl font-medium transition ${
                    categoryFilter === ''
                      ? 'bg-brand-600/15 text-brand-400 font-semibold'
                      : 'text-dark-muted hover:bg-dark-border/20 hover:text-gray-200'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleCategorySelect(cat.id.toString())}
                    className={`w-full text-left px-3 py-2 text-xs rounded-xl font-medium transition ${
                      categoryFilter === cat.id.toString()
                        ? 'bg-brand-600/15 text-brand-400 font-semibold'
                        : 'text-dark-muted hover:bg-dark-border/20 hover:text-gray-200'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags Select Sidebar */}
            <div className="space-y-3">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-300">
                <Tag className="w-3.5 h-3.5 text-brand-400" /> Popular Tags
              </span>
              <div className="flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <button
                    key={tag.id}
                    onClick={() => handleTagSelect(tagFilter === tag.name ? '' : tag.name)}
                    className={`px-2.5 py-1 text-[10px] font-semibold rounded-lg border transition ${
                      tagFilter === tag.name
                        ? 'bg-brand-600/20 border-brand-500 text-brand-400'
                        : 'bg-dark-bg border-dark-border text-dark-muted hover:border-dark-border/80 hover:text-gray-200'
                    }`}
                  >
                    #{tag.name}
                  </button>
                ))}
              </div>
            </div>

          </Card>
        </aside>

        {/* Prompts list grid */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Search form controls */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 w-4 h-4 text-dark-muted" />
              <input
                type="text"
                placeholder="Search templates query..."
                value={searchField}
                onChange={(e) => setSearchField(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-dark-card border border-dark-border text-gray-100 rounded-xl focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 placeholder-dark-muted transition duration-200"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-sm font-semibold rounded-xl transition shadow-lg shadow-brand-600/10"
            >
              Search
            </button>
          </form>

          {/* Active chips notification */}
          {(categoryFilter || tagFilter) && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-[10px] uppercase font-bold tracking-wider text-dark-muted">Active filters:</span>
              {categoryFilter && (
                <span className="text-[10px] font-semibold bg-brand-500/10 border border-brand-500/20 text-brand-400 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                  Category: {categories.find((c) => c.id.toString() === categoryFilter)?.name || 'Filtered'}
                  <button onClick={() => handleCategorySelect('')} className="hover:text-white font-bold ml-1">×</button>
                </span>
              )}
              {tagFilter && (
                <span className="text-[10px] font-semibold bg-brand-500/10 border border-brand-500/20 text-brand-400 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                  #{tagFilter}
                  <button onClick={() => handleTagSelect('')} className="hover:text-white font-bold ml-1">×</button>
                </span>
              )}
            </div>
          )}

          {/* Content area */}
          {loading ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-xl text-center">
              {error}
            </div>
          ) : prompts.length === 0 ? (
            <EmptyState
              title="No prompts matched your search"
              description="Adjust your search filters, reset categories, or be the first to create one!"
              actionLink={searchQuery || categoryFilter || tagFilter ? null : '/create-prompt'}
              actionText={searchQuery || categoryFilter || tagFilter ? null : 'Post Prompt'}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
                {prompts.map((prompt) => (
                  <PromptCard key={prompt.id} prompt={prompt} />
                ))}
              </div>
              
              <Pagination
                page={pageParam}
                limit={9}
                total={totalPrompts}
                onPageChange={handlePageChange}
              />
            </>
          )}

        </div>

      </div>
    </div>
  );
}
