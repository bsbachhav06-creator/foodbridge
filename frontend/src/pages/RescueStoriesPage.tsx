import React, { useEffect, useState } from 'react';
import { storyApi } from '../api/client';
import { RescueStory } from '../types';
import { useAuth } from '../context/AuthContext';
import { AnimatedList } from '../components/reactbits/AnimatedList';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  Heart,
  MessageCircle,
  Share2,
  MapPin,
  Utensils,
  PlusCircle,
  Sparkles,
  Send,
  Check,
} from 'lucide-react';

export const RescueStoriesPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [stories, setStories] = useState<RescueStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [mealsRescued, setMealsRescued] = useState(40);
  const [location, setLocation] = useState('Mumbai, India');
  const [imageUrl, setImageUrl] = useState('/images/food/thali-boxes.jpg');
  const [submitting, setSubmitting] = useState(false);
  const [commentText, setCommentText] = useState<Record<number, string>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    const loadStories = async () => {
      try {
        const res = await storyApi.getAll();
        if (res.data.success) setStories(res.data.data);
      } catch (e) {
        console.error('Failed to load rescue stories', e);
      } finally {
        setLoading(false);
      }
    };
    loadStories();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSubmitting(true);
    try {
      const res = await storyApi.create({
        title,
        description,
        mealsRescued,
        location,
        imageUrl,
      });
      if (res.data.success) {
        setStories((prev) => [res.data.data, ...prev]);
        setTitle('');
        setDescription('');
        setShowForm(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Sign in to publish a rescue story');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (id: number) => {
    try {
      const res = await storyApi.like(id);
      if (res.data.success) {
        setStories((prev) => prev.map((s) => (s.id === id ? res.data.data : s)));
      }
    } catch (e) {
      console.error('Failed to like story', e);
    }
  };

  const handleAddComment = async (id: number) => {
    const content = (commentText[id] || '').trim();
    if (!content) return;
    try {
      const res = await storyApi.addComment(id, content);
      if (res.data.success) {
        setStories((prev) => prev.map((s) => (s.id === id ? res.data.data : s)));
        setCommentText((prev) => ({ ...prev, [id]: '' }));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Sign in to comment on stories');
    }
  };

  const handleShare = async (story: RescueStory) => {
    const text = `${story.title} — ${story.mealsRescued} meals rescued in ${story.location} via FoodBridge!`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(story.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      alert(text);
    }
  };

  const totalStoryMeals = stories.reduce((acc, s) => acc + s.mealsRescued, 0);

  if (loading) return <LoadingSpinner message="Loading FoodBridge community stories..." />;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-black/[0.08] pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#F05A0A]">
            Community Feed &amp; Social Impact
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#183D29] tracking-tight mt-1">
            Food Rescue Stories
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Verified rescues and field updates shared by Donors, NGOs, and Volunteer couriers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#245B38] tabular-nums">
            {stories.length} Stories • {totalStoryMeals.toLocaleString()} Meals Featured
          </div>
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F05A0A] hover:bg-[#d94e07] text-white text-xs font-bold shadow-sm transition"
            >
              <PlusCircle className="w-4 h-4" />
              Share Rescue Story
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handlePublish}
          className="bg-white rounded-2xl border border-black/[0.08] shadow-sm p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#183D29]">
            <Sparkles className="w-4 h-4 text-[#F05A0A]" />
            Publish a Community Rescue Story
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Story headline (e.g. 80 Wedding Meals Delivered to Shelter)"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-[#F8FAF7]"
            />
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g. Bandra West, Mumbai)"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-[#F8FAF7]"
            />
          </div>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe how the surplus food was rescued, packed, and distributed..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-[#F8FAF7]"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Meals Rescued</label>
              <input
                type="number"
                min={1}
                value={mealsRescued}
                onChange={(e) => setMealsRescued(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-[#F8FAF7]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Photo Preset</label>
              <select
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs bg-[#F8FAF7]"
              >
                <option value="/images/food/thali-boxes.jpg">Thali Meal Boxes</option>
                <option value="/images/food/biryani.jpg">Hot Biryani Trays</option>
                <option value="/images/food/bakery.jpg">Bakery &amp; Bread Crates</option>
                <option value="/images/food/fruit-platters.jpg">Fresh Fruit Platters</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#245B38] hover:bg-[#183D29]"
            >
              {submitting ? 'Publishing...' : 'Publish Story'}
            </button>
          </div>
        </form>
      )}

      <AnimatedList
        items={stories}
        keyExtractor={(s) => s.id}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        renderItem={(story) => (
          <article className="bg-white rounded-2xl border border-black/[0.08] shadow-sm overflow-hidden flex flex-col justify-between h-full">
            <div>
              {story.imageUrl && (
                <div className="h-44 bg-slate-100 relative overflow-hidden">
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/food/biryani.jpg';
                    }}
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#183D29]/90 text-white text-[10px] font-bold">
                    {story.authorRole}
                  </span>
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-[#F05A0A] text-white text-[11px] font-bold inline-flex items-center gap-1 shadow tabular-nums">
                    <Utensils className="w-3 h-3" />
                    {story.mealsRescued} meals
                  </span>
                </div>
              )}

              <div className="p-5 space-y-2.5">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="font-bold text-[#245B38]">{story.authorName}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#F05A0A]" />
                    {story.location}
                  </span>
                </div>

                <h2 className="text-base font-extrabold text-[#18251D] leading-snug">{story.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{story.description}</p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleLike(story.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 tabular-nums"
                  >
                    <Heart className="w-4 h-4 fill-rose-500/20" />
                    {story.likesCount}
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 tabular-nums">
                    <MessageCircle className="w-4 h-4" />
                    {story.comments?.length || 0}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleShare(story)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#245B38] hover:text-[#F05A0A]"
                >
                  {copiedId === story.id ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  {copiedId === story.id ? 'Copied!' : 'Share'}
                </button>
              </div>

              {story.comments && story.comments.length > 0 && (
                <div className="space-y-1.5 max-h-24 overflow-y-auto bg-[#F8FAF7] p-2.5 rounded-xl border border-slate-200/70">
                  {story.comments.map((c) => (
                    <p key={c.id} className="text-[11px] text-slate-700">
                      <strong className="text-[#183D29]">{c.authorName}:</strong> {c.content}
                    </p>
                  ))}
                </div>
              )}

              {isAuthenticated && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAddComment(story.id);
                  }}
                  className="flex gap-1.5"
                >
                  <input
                    type="text"
                    value={commentText[story.id] || ''}
                    onChange={(e) => setCommentText((prev) => ({ ...prev, [story.id]: e.target.value }))}
                    placeholder="Add a comment..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] bg-[#F8FAF7]"
                  />
                  <button
                    type="submit"
                    aria-label="Post comment"
                    className="px-2.5 py-1.5 rounded-lg bg-[#245B38] text-white text-[11px] font-bold"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </form>
              )}
            </div>
          </article>
        )}
      />
    </div>
  );
};
