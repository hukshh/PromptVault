import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import PageHeader from '../components/PageHeader';
import Card from '../components/Card';
import Input from '../components/Input';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';

export default function EditPrompt() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  // Core Form State
  const [form, setForm] = useState({ title: '', description: '', content: '', categoryId: '' });
  const [selectedTagIds, setSelectedTagIds] = useState([]);

  // Option lists & status
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Errors state
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        const [catRes, tagRes, promptRes] = await Promise.all([
          axios.get('/api/categories'),
          axios.get('/api/tags'),
          axios.get(`/api/prompts/${id}`)
        ]);

        if (catRes.data.success) setCategories(catRes.data.data.categories);
        if (tagRes.data.success) setTags(tagRes.data.data.tags);

        if (promptRes.data.success) {
          const p = promptRes.data.data.prompt;

          // Check if author matches the logged-in user
          if (user && p.userId !== user.id) {
            addToast('You are not authorized to edit this prompt.', 'error');
            navigate('/dashboard', { replace: true });
            return;
          }

          setForm({
            title: p.title,
            description: p.description,
            content: p.content,
            categoryId: p.categoryId.toString()
          });

          // Set initially mapped tag IDs
          const initialTagIds = p.promptTags?.map((pt) => pt.tagId) || [];
          setSelectedTagIds(initialTagIds);
        }
      } catch (err) {
        setErrorMsg(err.response?.data?.message || err.message || 'Failed to retrieve prompt details.');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      loadData();
    }
  }, [id, user, navigate, addToast]);

  const handleInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
    setErrorMsg('');
  };

  const handleTagToggle = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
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

      const res = await axios.put(`/api/prompts/${id}`, payload);
      if (res.data.success) {
        addToast('Prompt updated successfully!', 'success');
        navigate(`/prompt/${id}`);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update prompt.');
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <PageHeader
        title="Edit Prompt Template"
        description="Update your prompt details and category tags."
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
            value={form.title}
            onChange={handleInput}
            error={fieldErrors.title}
            required
          />

          <Input
            label="Short Description"
            name="description"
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
            <Button variant="secondary" onClick={() => navigate(-1)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Save Changes
            </Button>
          </div>

        </form>

      </Card>
    </div>
  );
}
