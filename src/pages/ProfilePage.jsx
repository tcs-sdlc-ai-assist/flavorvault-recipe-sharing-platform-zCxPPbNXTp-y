import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { getRecipesByAuthor } from '../data/RecipeRepository.js';
import { getReviewCountByUser } from '../data/ReviewRepository.js';
import { getFavoriteRecipes, getFavoriteCount } from '../data/FavoriteRepository.js';
import { changePassword } from '../data/UserRepository.js';
import { Card } from '../components/ui/Card.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { StatusBadge } from '../components/ui/StatusBadge.jsx';
import { RecipeCard } from '../components/RecipeCard.jsx';
import { Pagination } from '../components/Pagination.jsx';

/* ---- constants ---- */
const PAGE_SIZE = 12;

const PROFILE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'recipes', label: 'My Recipes' },
  { id: 'favorites', label: 'Favorites' },
  { id: 'settings', label: 'Settings' },
];

const ROLE_COLOR_MAP = {
  admin: 'orange',
  user: 'teal',
};

/**
 * ProfilePage — authenticated user profile with tabs for overview, recipes, favorites, and settings.
 */
export default function ProfilePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated, loading: authLoading, logout, updateProfile } = useAuth();
  const { addToast } = useToast();

  /* ---- tab state ---- */
  const initialTab = PROFILE_TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);

  /* ---- data state ---- */
  const [userRecipes, setUserRecipes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [recipeCount, setRecipeCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /* ---- pagination ---- */
  const [recipePage, setRecipePage] = useState(1);
  const [favPage, setFavPage] = useState(1);

  /* ---- edit profile form ---- */
  const [editForm, setEditForm] = useState({ display_name: '', email: '' });
  const [editErrors, setEditErrors] = useState({});
  const [editSaving, setEditSaving] = useState(false);

  /* ---- password form ---- */
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSaving, setPasswordSaving] = useState(false);

  /* ---- redirect if not authenticated ---- */
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  /* ---- load data ---- */
  const loadData = useCallback(() => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const recipes = getRecipesByAuthor(user.id);
      setUserRecipes(recipes);
      setRecipeCount(recipes.length);
      setReviewCount(getReviewCountByUser(user.id));
      const favs = getFavoriteRecipes(user.id);
      setFavorites(favs);
      setFavoriteCount(getFavoriteCount(user.id));
      setEditForm({
        display_name: user.display_name || '',
        email: user.email || '',
      });
    } catch (err) {
      setError(err.message || 'Failed to load profile data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /* ---- tab change handler ---- */
  function handleTabChange(tabId) {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  }

  /* ---- edit profile handlers ---- */
  function handleEditChange(e) {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    setEditErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function handleEditSave(e) {
    e.preventDefault();
    const errors = {};
    if (!editForm.display_name.trim()) {
      errors.display_name = 'Display name is required.';
    }
    if (!editForm.email.trim()) {
      errors.email = 'Email is required.';
    }
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }
    setEditSaving(true);
    try {
      const result = updateProfile({
        display_name: editForm.display_name.trim(),
        email: editForm.email.trim(),
      });
      if (result.status === 'success') {
        addToast('Profile updated successfully.', 'success');
      } else {
        addToast(result.message || 'Failed to update profile.', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred.', 'error');
    } finally {
      setEditSaving(false);
    }
  }

  /* ---- password handlers ---- */
  function handlePasswordChange(e) {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    setPasswordErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  function handlePasswordSave(e) {
    e.preventDefault();
    const errors = {};
    if (!passwordForm.current_password) {
      errors.current_password = 'Current password is required.';
    }
    if (!passwordForm.new_password || passwordForm.new_password.length < 6) {
      errors.new_password = 'New password must be at least 6 characters.';
    }
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      errors.confirm_password = 'Passwords do not match.';
    }
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }
    setPasswordSaving(true);
    try {
      const result = changePassword(
        user.id,
        passwordForm.current_password,
        passwordForm.new_password,
      );
      if (result.status === 'success') {
        addToast('Password changed successfully.', 'success');
        setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
        setPasswordErrors({});
      } else {
        addToast(result.message || 'Failed to change password.', 'error');
      }
    } catch (err) {
      addToast(err.message || 'An unexpected error occurred.', 'error');
    } finally {
      setPasswordSaving(false);
    }
  }

  /* ---- logout handler ---- */
  function handleLogout() {
    logout();
    addToast('You have been logged out.', 'info');
    navigate('/login', { replace: true });
  }

  /* ---- guard ---- */
  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="h-16 w-16 rounded-full bg-slate-200" />
          <div className="h-4 w-40 rounded bg-slate-200" />
          <div className="h-3 w-24 rounded bg-slate-200" />
        </div>
      </div>
    );
  }

  /* ---- date formatting helper ---- */
  function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  /* ---- pagination helpers ---- */
  const recipeTotalPages = Math.ceil(userRecipes.length / PAGE_SIZE);
  const pagedRecipes = userRecipes.slice(
    (recipePage - 1) * PAGE_SIZE,
    recipePage * PAGE_SIZE,
  );

  const favTotalPages = Math.ceil(favorites.length / PAGE_SIZE);
  const pagedFavorites = favorites.slice(
    (favPage - 1) * PAGE_SIZE,
    favPage * PAGE_SIZE,
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* ---- Page Header ---- */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        {/* Avatar placeholder */}
        <div className="flex-shrink-0 h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 text-primary-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-slate-900 truncate">
            {user.display_name}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Member since {formatDate(user.created_at)}
          </p>
        </div>
        {/* Quick stats */}
        <div className="flex items-center gap-6 text-center">
          <div>
            <p className="text-xl font-bold text-slate-900">{recipeCount}</p>
            <p className="text-xs text-slate-500">Recipes</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900">{reviewCount}</p>
            <p className="text-xs text-slate-500">Reviews</p>
          </div>
          <div>
            <p className="text-xl font-bold text-slate-900">{favoriteCount}</p>
            <p className="text-xs text-slate-500">Favorites</p>
          </div>
        </div>
      </div>

      {/* ---- Tabs ---- */}
      <Tabs tabs={PROFILE_TABS} activeTab={activeTab} onTabChange={handleTabChange} />

      {/* ---- Tab Panels ---- */}
      <div className="mt-6">
        {/* ======== OVERVIEW ======== */}
        {activeTab === 'overview' && (
          <div
            role="tabpanel"
            id="tabpanel-overview"
            aria-labelledby="tab-overview"
          >
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-28 rounded-xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : error ? (
              <Card className="p-6 text-center text-red-600">{error}</Card>
            ) : (
              <div className="space-y-6">
                {/* User info card */}
                <Card className="p-6">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">
                    Profile Information
                  </h2>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    <div>
                      <dt className="text-sm font-medium text-slate-500">Display Name</dt>
                      <dd className="mt-0.5 text-slate-900">{user.display_name}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-slate-500">Email</dt>
                      <dd className="mt-0.5 text-slate-900">{user.email}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-slate-500">Username</dt>
                      <dd className="mt-0.5 text-slate-900">@{user.username}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-slate-500">Role</dt>
                      <dd className="mt-1">
                        <StatusBadge
                          label={user.role === 'admin' ? 'Admin' : 'User'}
                          color={ROLE_COLOR_MAP[user.role] || 'slate'}
                          size="sm"
                        />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-slate-500">Member Since</dt>
                      <dd className="mt-0.5 text-slate-900">{formatDate(user.created_at)}</dd>
                    </div>
                  </dl>
                </Card>

                {/* Stats cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Recipes created */}
                  <Card hoverable className="p-6 flex items-center gap-4">
                    <div className="flex-shrink-0 h-12 w-12 rounded-lg bg-orange-100 flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-orange-600"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                        <line x1="16" y1="13" x2="8" y2="13" />
                        <line x1="16" y1="17" x2="8" y2="17" />
                        <polyline points="10 9 9 9 8 9" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{recipeCount}</p>
                      <p className="text-sm text-slate-500">Recipes Created</p>
                    </div>
                  </Card>

                  {/* Reviews written */}
                  <Card hoverable className="p-6 flex items-center gap-4">
                    <div className="flex-shrink-0 h-12 w-12 rounded-lg bg-teal-100 flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-teal-600"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{reviewCount}</p>
                      <p className="text-sm text-slate-500">Reviews Written</p>
                    </div>
                  </Card>

                  {/* Favorites saved */}
                  <Card hoverable className="p-6 flex items-center gap-4">
                    <div className="flex-shrink-0 h-12 w-12 rounded-lg bg-red-100 flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6 text-red-500"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-slate-900">{favoriteCount}</p>
                      <p className="text-sm text-slate-500">Favorites Saved</p>
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======== MY RECIPES ======== */}
        {activeTab === 'recipes' && (
          <div
            role="tabpanel"
            id="tabpanel-recipes"
            aria-labelledby="tab-recipes"
          >
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-48 rounded-xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : userRecipes.length === 0 ? (
              <EmptyState
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                }
                title="No Recipes Yet"
                description="You haven't created any recipes. Share your first culinary creation!"
                action={
                  <Link to="/recipes/new">
                    <Button variant="primary">Create Your First Recipe</Button>
                  </Link>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pagedRecipes.map((recipe, idx) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      index={(recipePage - 1) * PAGE_SIZE + idx}
                    />
                  ))}
                </div>
                {recipeTotalPages > 1 && (
                  <div className="mt-8">
                    <Pagination
                      currentPage={recipePage}
                      totalPages={recipeTotalPages}
                      onPageChange={setRecipePage}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ======== FAVORITES ======== */}
        {activeTab === 'favorites' && (
          <div
            role="tabpanel"
            id="tabpanel-favorites"
            aria-labelledby="tab-favorites"
          >
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-48 rounded-xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : favorites.length === 0 ? (
              <EmptyState
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-12 w-12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                }
                title="No Favorites Yet"
                description="You haven't saved any recipes to your favorites. Browse and heart the ones you love!"
                action={
                  <Link to="/recipes">
                    <Button variant="primary">Browse Recipes</Button>
                  </Link>
                }
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pagedFavorites.map((recipe, idx) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      index={(favPage - 1) * PAGE_SIZE + idx}
                    />
                  ))}
                </div>
                {favTotalPages > 1 && (
                  <div className="mt-8">
                    <Pagination
                      currentPage={favPage}
                      totalPages={favTotalPages}
                      onPageChange={setFavPage}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ======== SETTINGS ======== */}
        {activeTab === 'settings' && (
          <div
            role="tabpanel"
            id="tabpanel-settings"
            aria-labelledby="tab-settings"
            className="space-y-8"
          >
            {/* ---- Edit Profile ---- */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Edit Profile</h2>
              <form onSubmit={handleEditSave} className="space-y-4 max-w-md">
                <FormField
                  label="Display Name"
                  name="display_name"
                  value={editForm.display_name}
                  onChange={handleEditChange}
                  error={editErrors.display_name}
                  required
                  placeholder="Your display name"
                />
                <FormField
                  label="Email"
                  name="email"
                  type="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  error={editErrors.email}
                  required
                  placeholder="you@example.com"
                />
                <Button type="submit" variant="primary" disabled={editSaving}>
                  {editSaving ? 'Saving…' : 'Save Changes'}
                </Button>
              </form>
            </Card>

            {/* ---- Change Password ---- */}
            <Card className="p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Change Password</h2>
              <form onSubmit={handlePasswordSave} className="space-y-4 max-w-md">
                <FormField
                  label="Current Password"
                  name="current_password"
                  type="password"
                  value={passwordForm.current_password}
                  onChange={handlePasswordChange}
                  error={passwordErrors.current_password}
                  required
                  placeholder="Enter current password"
                />
                <FormField
                  label="New Password"
                  name="new_password"
                  type="password"
                  value={passwordForm.new_password}
                  onChange={handlePasswordChange}
                  error={passwordErrors.new_password}
                  required
                  placeholder="Min 6 characters"
                />
                <FormField
                  label="Confirm New Password"
                  name="confirm_password"
                  type="password"
                  value={passwordForm.confirm_password}
                  onChange={handlePasswordChange}
                  error={passwordErrors.confirm_password}
                  required
                  placeholder="Re-enter new password"
                />
                <Button type="submit" variant="primary" disabled={passwordSaving}>
                  {passwordSaving ? 'Updating…' : 'Update Password'}
                </Button>
              </form>
            </Card>

            {/* ---- Danger Zone ---- */}
            <Card className="p-6 border-red-200">
              <h2 className="text-lg font-semibold text-red-600 mb-2">Danger Zone</h2>
              <p className="text-sm text-slate-500 mb-4">
                Logging out will end your current session.
              </p>
              <Button variant="danger" onClick={handleLogout}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-2"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Logout
              </Button>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
