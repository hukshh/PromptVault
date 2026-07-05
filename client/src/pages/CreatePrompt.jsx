import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function CreatePrompt() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  // Core Form State
  const [form, setForm] = useState({ title: '', description: '', content: '', categoryId: '' });
  const [selectedTagIds, setSelectedTagIds] = useState([]);

  // Option lists
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loadingLists, setLoadingLists] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Errors state
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const loadFormOptions = async () => {
      try {
        const [catRes, tagRes] = await Promise.all([
          api.get('/api/categories'),
          api.get('/api/tags')
        ]);
        if (catRes.data.success) {
          setCategories(catRes.data.data.categories);
        }
        if (tagRes.data.success) {
          setTags(tagRes.data.data.tags);
        }
      } catch (err) {
        addToast('Failed to load category or tag choices.', 'error');
      } finally {
        setLoadingLists(false);
      }
    };

    loadFormOptions();
  }, [addToast]);

  const handleInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    setErrorMsg('');
  };

  const handleTagToggle = (id) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((tagId) => tagId !== id) : [...prev, id]
    );
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setErrorMsg('');

    // Pre-submit checks
    if (!form.title.trim() || !form.description.trim() || !form.content.trim() || !form.categoryId) {
      setErrorMsg('Please fill in all required fields.');
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        content: form.content.trim(),
        categoryId: parseInt(form.categoryId, 10),
        tagIds: selectedTagIds
      };

      const res = await api.post('/api/prompts', payload);
      if (res.data.success) {
        addToast('Prompt published successfully!', 'success');
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to submit prompt.');
      if (err.response?.data?.errors && err.response.data.errors.length > 0) {
        const errorMap = {};
        err.response.data.errors.forEach((e) => {
          errorMap[e.path || e.param] = e.msg;
        });
        setFieldErrors(errorMap);
      }
      setSubmitting(false);
    }
  };

  if (loadingLists) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Share Prompt Template"
        description="Share your custom prompt instructions with the community."
      />

      <Card className="p-8 border-dark-border/80 shadow-2xl bg-dark-card/90">
        
        {errorMsg && !Object.keys(fieldErrors).length && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold rounded-xl text-center mb-6">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-6">
          
          <Input
            label="Prompt Title"
            name="title"
            placeholder="e.g. photorealistic architectural generator"
            value={form.title}
            onChange={handleInput}
            error={fieldErrors.title}
            required
          />

          <Input
            label="Short Description"
            name="description"
            placeholder="Describe what tasks this prompt handles and what model it matches."
            value={form.description}
            onChange={handleInput}
            error={fieldErrors.description}
            required
          />

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="categoryId" className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="categoryId"
              name="categoryId"
              value={form.categoryId}
              onChange={handleInput}
              required
              className={`w-full px-4 py-3 text-sm bg-dark-bg border text-gray-100 rounded-xl transition duration-200 focus:outline-none ${
                fieldErrors.categoryId
                  ? 'border-rose-500 focus:border-rose-500'
                  : 'border-dark-border focus:border-brand-500'
              }`}
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            {fieldErrors.categoryId && (
              <span className="text-xs text-rose-500 font-medium mt-0.5">{fieldErrors.categoryId}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5 w-full">
            <label htmlFor="content" className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
              Prompt Instructions Template <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="content"
              name="content"
              placeholder="Act as a copywriter... [insert details here]"
              value={form.content}
              onChange={handleInput}
              required
              className={`w-full px-4 py-3 text-sm bg-dark-bg border text-gray-100 rounded-xl transition duration-200 focus:outline-none font-mono min-h-[160px] ${
                fieldErrors.content
                  ? 'border-rose-500 focus:border-rose-500'
                  : 'border-dark-border focus:border-brand-500'
              }`}
            />
            {fieldErrors.content && (
              <span className="text-xs text-rose-500 font-medium mt-0.5">{fieldErrors.content}</span>
            )}
          </div>

          {/* Tags Selection Grid */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider block">Associate Tags</span>
            <div className="flex flex-wrap gap-2.5">
              {tags.map((tag) => {
                const isSelected = selectedTagIds.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleTagToggle(tag.id)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition ${
                      isSelected
                        ? 'bg-brand-600/20 border-brand-500 text-brand-400 font-bold'
                        : 'bg-dark-bg border-dark-border text-dark-muted hover:border-dark-border/80 hover:text-gray-200'
                    }`}
                  >
                    #{tag.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
            <Button variant="secondary" onClick={() => navigate('/dashboard')} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Publish Prompt
            </Button>
          </div>

        </form>

      </Card>
    </div>
  );
}
