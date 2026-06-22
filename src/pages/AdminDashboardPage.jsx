import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { getAllUsers, deleteUser } from '../data/UserRepository.js';
import { getAllRecipes } from '../data/RecipeRepository.js';
import { getAllReviews, deleteReview } from '../data/ReviewRepository.js';
import { getAllTags, createTag, updateTag, deleteTag } from '../data/TagRepository.js';
import { getUserById } from '../data/UserRepository.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { StarRating } from '../components/StarRating.jsx';

/* ---- role badge color map ---- */
const ROLE_COLOR_MAP = {
  admin: 'orange',
  user: 'teal',
};

/**
 * AdminDashboardPage — admin-only dashboard with stats, review management,
 * tag management, and user management.
 */
export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { addToast } = useToast();

  /* ---- data state ---- */
  const [recipes, setRecipes] = useState([]);
  const [users, setUsers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ---- stats ---- */
  const [stats, setStats] = useState({
    totalRecipes: 0,
    totalUsers: 0,
    totalReviews: 0,
    recipesThisWeek: 0,
  });

  /* ---- tag management ---- */
  const [newTagName, setNewTagName] = useState('');
  const [newTagError, setNewTagError] = useState('');
  const [editingTag, setEditingTag] = useState(null); // { id, name }
  const [editTagError, setEditTagError] = useState('');

  /* ---- confirm dialog ---- */
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  /* ---- resolved lookup maps for reviews ---- */
  const [recipeMap, setRecipeMap] = useState({});
  const [userMap, setUserMap] = useState({});

  /* ---- redirect if not admin ---- */
  useEffect(() => {
    if (!authLoading && !isAdmin) {
      addToast('Access denied', 'error');
      navigate('/recipes', { replace: true });
    }
  }, [authLoading, isAdmin, navigate, addToast]);

  /* ---- load all data ---- */
  const loadData = useCallback(() => {
    setLoading(true);
    try {
      const allRecipes = getAllRecipes();
      const allUsers = getAllUsers();
      const allReviews = getAllReviews();
      const allTags = getAllTags();

      setRecipes(allRecipes);
      setUsers(allUsers);
      setReviews(allReviews);
      setTags(allTags);

      /* build lookup maps */
      const rMap = {};
      for (const r of allRecipes) {
        rMap[r.id] = r.title;
      }
      setRecipeMap(rMap);

      const uMap = {};
      for (const u of allUsers) {
        uMap[u.id] = u.display_name;
      }
      setUserMap(uMap);

      /* compute stats */
      const now = Date.now();
      const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
      const recipesThisWeek = allRecipes.filter(
        (r) => new Date(r.created_at).getTime() >= oneWeekAgo,
      ).length;

      setStats({
        totalRecipes: allRecipes.length,
        totalUsers: allUsers.length,
        totalReviews: allReviews.length,
        recipesThisWeek,
      });
    } catch (err) {
      addToast(err.message || 'Failed to load dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadData();
    }
  }, [authLoading, isAdmin, loadData]);

  /* ---- date formatting helper ---- */
  function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  /* ---- close confirm dialog ---- */
  function closeConfirm() {
    setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null });
  }

  /* ================================================================== */
  /*  REVIEW ACTIONS                                                     */
  /* ================================================================== */

  function handleDeleteReview(reviewId) {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Review',
      message: 'Are you sure you want to delete this review? This action cannot be undone.',
      onConfirm: () => {
        const result = deleteReview(reviewId);
        if (result.status === 'success') {
          addToast('Review deleted.', 'success');
          loadData();
        } else {
          addToast(result.message || 'Failed to delete review.', 'error');
        }
        closeConfirm();
      },
    });
  }

  /* ================================================================== */
  /*  TAG ACTIONS                                                        */
  /* ================================================================== */

  function handleAddTag(e) {
    e.preventDefault();
    const trimmed = newTagName.trim();
    if (!trimmed) {
      setNewTagError('Tag name is required.');
      return;
    }
    const existing = tags.find(
      (t) => t.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (existing) {
      setNewTagError('A tag with this name already exists.');
      return;
    }
    const result = createTag({ name: trimmed });
    if (result.status === 'success') {
      addToast('Tag created.', 'success');
      setNewTagName('');
      setNewTagError('');
      loadData();
    } else {
      addToast(result.message || 'Failed to create tag.', 'error');
    }
  }

  function handleStartEditTag(tag) {
    setEditingTag({ id: tag.id, name: tag.name });
    setEditTagError('');
  }

  function handleCancelEditTag() {
    setEditingTag(null);
    setEditTagError('');
  }

  function handleSaveEditTag() {
    if (!editingTag) return;
    const trimmed = editingTag.name.trim();
    if (!trimmed) {
      setEditTagError('Tag name is required.');
      return;
    }
    const result = updateTag(editingTag.id, { name: trimmed });
    if (result.status === 'success') {
      addToast('Tag updated.', 'success');
      setEditingTag(null);
      setEditTagError('');
      loadData();
    } else {
      setEditTagError(result.message || 'Failed to update tag.');
    }
  }

  function handleDeleteTag(tagId) {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Tag',
      message: 'Are you sure you want to delete this tag? This action cannot be undone.',
      onConfirm: () => {
        const result = deleteTag(tagId);
        if (result.status === 'success') {
          addToast('Tag deleted.', 'success');
          loadData();
        } else {
          addToast(result.message || 'Failed to delete tag.', 'error');
        }
        closeConfirm();
      },
    });
  }

  /* ================================================================== */
  /*  USER ACTIONS                                                       */
  /* ================================================================== */

  function handleDeleteUser(userId) {
    if (userId === user?.id) {
      addToast('You cannot delete your own account.', 'error');
      return;
    }
    if (userId === 'user_admin') {
      addToast('The seeded admin account cannot be deleted.', 'error');
      return;
    }
    setConfirmDialog({
      isOpen: true,
      title: 'Delete User',
      message: 'Are you sure you want to delete this user? This action cannot be undone.',
      onConfirm: () => {
        const result = deleteUser(userId);
        if (result.status === 'success') {
          addToast('User deleted.', 'success');
          loadData();
        } else {
          addToast(result.message || 'Failed to delete user.', 'error');
        }
        closeConfirm();
      },
    });
  }

  /* ---- guard ---- */
  if (authLoading || !isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="h-12 w-12 rounded-lg bg-slate-200" />
          <div className="h-4 w-48 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  /* ---- sorted reviews (last 10 by created_at desc) ---- */
  const recentReviews = [...reviews]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10);

  /* ---- trend arrow helper ---- */
  function TrendArrow({ value }) {
    if (value > 0) {
      return (
        <span className="inline-flex items-center text-teal-600 text-xs font-medium ml-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
            <polyline points="17 6 23 6 23 12" />
          </svg>
          +{value}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center text-slate-400 text-xs font-medium ml-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        0
      </span>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* ---- Page Title ---- */}
      <div className="flex items-center gap-3 mb-8">
        {/* Shield icon */}
        <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-primary-100 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-primary-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
      </div>

      {/* ================================================================ */}
      {/*  KPI STATS SECTION                                               */}
      {/* ================================================================ */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {/* Total Recipes */}
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">{stats.totalRecipes}</p>
                <p className="text-sm text-slate-500">Total Recipes</p>
              </div>
            </div>
          </Card>

          {/* Total Users */}
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">{stats.totalUsers}</p>
                <p className="text-sm text-slate-500">Total Users</p>
              </div>
            </div>
          </Card>

          {/* Total Reviews */}
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-teal-100 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-teal-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">{stats.totalReviews}</p>
                <p className="text-sm text-slate-500">Total Reviews</p>
              </div>
            </div>
          </Card>

          {/* Recipes This Week */}
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 h-10 w-10 rounded-lg bg-pink-100 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-pink-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                  <polyline points="17 6 23 6 23 12" />
                </svg>
              </div>
              <div className="flex items-baseline">
                <div>
                  <p className="text-3xl font-bold text-slate-900">{stats.recipesThisWeek}</p>
                  <p className="text-sm text-slate-500">Recipes This Week</p>
                </div>
                <TrendArrow value={stats.recipesThisWeek} />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ================================================================ */}
      {/*  MINI SVG CHART — recipe creation activity (last 7 days)         */}
      {/* ================================================================ */}
      {!loading && (
        <Card className="p-6 mb-10">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Recipe Activity (Last 7 Days)</h2>
          <RecipeActivityChart recipes={recipes} />
        </Card>
      )}

      {/* ================================================================ */}
      {/*  RECENT REVIEWS                                                  */}
      {/* ================================================================ */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Reviews</h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Recipe</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Reviewer</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Rating</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Date</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 5 }, (_, i) => (
                    <tr key={i}>
                      {[1, 2, 3, 4, 5].map((c) => (
                        <td key={c} className="px-4 py-3">
                          <div className="h-4 w-24 rounded bg-slate-100 animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : recentReviews.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                      No reviews yet.
                    </td>
                  </tr>
                ) : (
                  recentReviews.map((review) => (
                    <tr key={review.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-slate-900 max-w-[200px] truncate">
                        {recipeMap[review.recipe_id] || 'Unknown Recipe'}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {userMap[review.user_id] || 'Unknown User'}
                      </td>
                      <td className="px-4 py-3">
                        <StarRating rating={review.rating} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                        {formatDate(review.created_at)}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDeleteReview(review.id)}
                          aria-label={`Delete review by ${userMap[review.user_id] || 'user'}`}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* ================================================================ */}
      {/*  TAG MANAGEMENT                                                  */}
      {/* ================================================================ */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Tag Management</h2>
        <Card className="p-6">
          {/* Add new tag */}
          <form onSubmit={handleAddTag} className="flex items-end gap-3 mb-6">
            <div className="flex-1 max-w-xs">
              <label htmlFor="new-tag-name" className="block text-sm font-medium text-slate-700 mb-1">
                New Tag
              </label>
              <input
                id="new-tag-name"
                type="text"
                value={newTagName}
                onChange={(e) => {
                  setNewTagName(e.target.value);
                  setNewTagError('');
                }}
                placeholder="Enter tag name"
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition ${
                  newTagError
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-slate-300 focus:ring-primary-500 focus:border-primary-500'
                }`}
                aria-invalid={newTagError ? 'true' : undefined}
                aria-describedby={newTagError ? 'new-tag-error' : undefined}
              />
              {newTagError && (
                <p id="new-tag-error" role="alert" className="text-red-500 text-xs mt-1">
                  {newTagError}
                </p>
              )}
            </div>
            <Button type="submit" variant="primary" size="sm">
              Add Tag
            </Button>
          </form>

          {/* Tag list */}
          {tags.length === 0 ? (
            <p className="text-sm text-slate-500">No tags created yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {tags.map((tag) => (
                <li key={tag.id} className="flex items-center gap-3 py-2.5">
                  {editingTag && editingTag.id === tag.id ? (
                    /* Inline edit mode */
                    <>
                      <div className="flex-1">
                        <input
                          type="text"
                          value={editingTag.name}
                          onChange={(e) =>
                            setEditingTag((prev) => ({ ...prev, name: e.target.value }))
                          }
                          className={`w-full max-w-xs border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 transition ${
                            editTagError
                              ? 'border-red-500 focus:ring-red-500'
                              : 'border-slate-300 focus:ring-primary-500'
                          }`}
                          aria-label="Edit tag name"
                          aria-invalid={editTagError ? 'true' : undefined}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveEditTag();
                            }
                            if (e.key === 'Escape') {
                              handleCancelEditTag();
                            }
                          }}
                        />
                        {editTagError && (
                          <p role="alert" className="text-red-500 text-xs mt-0.5">
                            {editTagError}
                          </p>
                        )}
                      </div>
                      <Button variant="primary" size="sm" onClick={handleSaveEditTag}>
                        Save
                      </Button>
                      <Button variant="ghost" size="sm" onClick={handleCancelEditTag}>
                        Cancel
                      </Button>
                    </>
                  ) : (
                    /* Display mode */
                    <>
                      <span className="flex-1 text-sm text-slate-800">{tag.name}</span>
                      <button
                        type="button"
                        onClick={() => handleStartEditTag(tag)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 transition-colors"
                        aria-label={`Edit tag ${tag.name}`}
                      >
                        {/* Pencil icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTag(tag.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 transition-colors"
                        aria-label={`Delete tag ${tag.name}`}
                      >
                        {/* Trash icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      {/* ================================================================ */}
      {/*  USER MANAGEMENT                                                 */}
      {/* ================================================================ */}
      <section className="mb-10">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">User Management</h2>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Username</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Display Name</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Email</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Role</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Joined</th>
                  <th scope="col" className="px-4 py-3 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 3 }, (_, i) => (
                    <tr key={i}>
                      {[1, 2, 3, 4, 5, 6].map((c) => (
                        <td key={c} className="px-4 py-3">
                          <div className="h-4 w-20 rounded bg-slate-100 animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      No users found.
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const isSelf = u.id === user?.id;
                    const isSeededAdmin = u.id === 'user_admin';
                    const canDelete = !isSelf && !isSeededAdmin;

                    return (
                      <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3 text-slate-900 font-medium">
                          @{u.username}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{u.display_name}</td>
                        <td className="px-4 py-3 text-slate-500">{u.email}</td>
                        <td className="px-4 py-3">
                          <StatusBadge
                            label={u.role === 'admin' ? 'Admin' : 'User'}
                            color={ROLE_COLOR_MAP[u.role] || 'slate'}
                            size="sm"
                          />
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                          {formatDate(u.created_at)}
                        </td>
                        <td className="px-4 py-3">
                          {canDelete ? (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleDeleteUser(u.id)}
                              aria-label={`Delete user ${u.display_name}`}
                            >
                              Delete
                            </Button>
                          ) : (
                            <span className="text-xs text-slate-400 italic">
                              {isSelf ? 'You' : 'Protected'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* ---- Confirm Dialog ---- */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm || closeConfirm}
        onCancel={closeConfirm}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}

/* ================================================================== */
/*  RecipeActivityChart — hand-rolled SVG bar chart for last 7 days    */
/* ================================================================== */

function RecipeActivityChart({ recipes }) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.push({
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateStr: d.toISOString().slice(0, 10),
    });
  }

  const counts = days.map((day) => {
    return recipes.filter((r) => {
      if (!r.created_at) return false;
      return r.created_at.slice(0, 10) === day.dateStr;
    }).length;
  });

  const maxCount = Math.max(...counts, 1);
  const chartHeight = 120;
  const barWidth = 32;
  const gap = 12;
  const chartWidth = days.length * (barWidth + gap) - gap;

  return (
    <div className="overflow-x-auto">
      <svg
        width={chartWidth + 40}
        height={chartHeight + 40}
        viewBox={`0 0 ${chartWidth + 40} ${chartHeight + 40}`}
        role="img"
        aria-label="Recipe creation activity chart for the last 7 days"
        className="mx-auto"
      >
        {days.map((day, i) => {
          const barHeight = maxCount > 0 ? (counts[i] / maxCount) * chartHeight : 0;
          const x = 20 + i * (barWidth + gap);
          const y = chartHeight - barHeight + 10;

          return (
            <g key={day.dateStr}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight || 2}
                rx={4}
                className="fill-primary-400 hover:fill-primary-500 transition-colors"
              />
              {/* Count label */}
              <text
                x={x + barWidth / 2}
                y={y - 6}
                textAnchor="middle"
                className="fill-slate-600 text-xs font-medium"
                fontSize={11}
              >
                {counts[i]}
              </text>
              {/* Day label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 28}
                textAnchor="middle"
                className="fill-slate-500 text-xs"
                fontSize={11}
              >
                {day.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
