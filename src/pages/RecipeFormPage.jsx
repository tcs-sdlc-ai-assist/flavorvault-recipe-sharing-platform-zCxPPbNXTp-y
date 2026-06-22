import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRecipeById, createRecipe, updateRecipe } from '../data/RecipeRepository.js';
import { getAllTags } from '../data/TagRepository.js';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.jsx';
import { Alert } from '../components/ui/Alert.jsx';

const INITIAL_FORM = {
  title: '',
  description: '',
  ingredients: [''],
  steps: [''],
  prep_time: '',
  cook_time: '',
  servings: '',
  tags: [],
};

/**
 * RecipeFormPage — create or edit a recipe.
 * Route: /recipes/new (create) or /recipes/:id/edit (edit).
 */
export default function RecipeFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { addToast } = useToast();

  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({ ...INITIAL_FORM });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableTags, setAvailableTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState(null);

  /* ---- load tags and existing recipe ---- */
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/recipes');
      return;
    }

    setLoading(true);
    try {
      setAvailableTags(getAllTags());

      if (isEditMode) {
        const existing = getRecipeById(id);
        if (!existing) {
          addToast('Recipe not found.', 'error');
          navigate('/recipes');
          return;
        }

        // Authorization check
        const isOwner = user && existing.author_id === user.id;
        if (!isOwner && !isAdmin) {
          addToast('You are not authorized to edit this recipe.', 'error');
          navigate('/recipes');
          return;
        }

        setFormData({
          title: existing.title || '',
          description: existing.description || '',
          ingredients: existing.ingredients && existing.ingredients.length > 0 ? [...existing.ingredients] : [''],
          steps: existing.steps && existing.steps.length > 0 ? [...existing.steps] : [''],
          prep_time: existing.prep_time || '',
          cook_time: existing.cook_time || '',
          servings: existing.servings || '',
          tags: existing.tags ? [...existing.tags] : [],
        });
      }
    } catch {
      addToast('Failed to load form data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, isEditMode, isAuthenticated, user, isAdmin, navigate, addToast]);

  /* ---- field change handlers ---- */
  function handleFieldChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  function handleIngredientChange(index, value) {
    setFormData((prev) => {
      const updated = [...prev.ingredients];
      updated[index] = value;
      return { ...prev, ingredients: updated };
    });
    if (errors.ingredients) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.ingredients;
        return next;
      });
    }
  }

  function addIngredient() {
    setFormData((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, ''],
    }));
  }

  function removeIngredient(index) {
    setFormData((prev) => {
      const updated = prev.ingredients.filter((_, i) => i !== index);
      return { ...prev, ingredients: updated.length > 0 ? updated : [''] };
    });
  }

  function handleStepChange(index, value) {
    setFormData((prev) => {
      const updated = [...prev.steps];
      updated[index] = value;
      return { ...prev, steps: updated };
    });
    if (errors.steps) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.steps;
        return next;
      });
    }
  }

  function addStep() {
    setFormData((prev) => ({
      ...prev,
      steps: [...prev.steps, ''],
    }));
  }

  function removeStep(index) {
    setFormData((prev) => {
      const updated = prev.steps.filter((_, i) => i !== index);
      return { ...prev, steps: updated.length > 0 ? updated : [''] };
    });
  }

  function moveStep(index, direction) {
    setFormData((prev) => {
      const updated = [...prev.steps];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= updated.length) return prev;
      [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
      return { ...prev, steps: updated };
    });
  }

  function toggleTag(tagId) {
    setFormData((prev) => {
      const current = prev.tags;
      const next = current.includes(tagId)
        ? current.filter((t) => t !== tagId)
        : [...current, tagId];
      return { ...prev, tags: next };
    });
  }

  /* ---- validation ---- */
  function validate() {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required.';
    }

    const nonEmptyIngredients = formData.ingredients.filter((i) => i.trim() !== '');
    if (nonEmptyIngredients.length === 0) {
      newErrors.ingredients = 'At least one ingredient is required.';
    }

    const nonEmptySteps = formData.steps.filter((s) => s.trim() !== '');
    if (nonEmptySteps.length === 0) {
      newErrors.steps = 'At least one step is required.';
    }

    const prepTime = Number(formData.prep_time);
    if (!formData.prep_time || isNaN(prepTime) || prepTime <= 0) {
      newErrors.prep_time = 'Prep time must be greater than 0.';
    }

    const cookTime = Number(formData.cook_time);
    if (!formData.cook_time || isNaN(cookTime) || cookTime <= 0) {
      newErrors.cook_time = 'Cook time must be greater than 0.';
    }

    const servings = Number(formData.servings);
    if (!formData.servings || isNaN(servings) || servings <= 0) {
      newErrors.servings = 'Servings must be greater than 0.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  /* ---- submit ---- */
  function handleSubmit(e) {
    e.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const cleanedIngredients = formData.ingredients.filter((i) => i.trim() !== '');
      const cleanedSteps = formData.steps.filter((s) => s.trim() !== '');

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        ingredients: cleanedIngredients,
        steps: cleanedSteps,
        prep_time: Number(formData.prep_time),
        cook_time: Number(formData.cook_time),
        servings: Number(formData.servings),
        tags: formData.tags,
      };

      let result;
      if (isEditMode) {
        result = updateRecipe(id, payload);
      } else {
        result = createRecipe({ ...payload, author_id: user.id });
      }

      if (result.status === 'success') {
        addToast(
          isEditMode ? 'Recipe updated successfully!' : 'Recipe created successfully!',
          'success',
        );
        const recipeId = result.recipe ? result.recipe.id : id;
        navigate(`/recipes/${recipeId}`);
      } else {
        setSubmitError(result.message || 'Failed to save recipe.');
        addToast(result.message || 'Failed to save recipe.', 'error');
      }
    } catch (err) {
      setSubmitError('An unexpected error occurred.');
      addToast('An unexpected error occurred.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleCancel() {
    if (isEditMode) {
      navigate(`/recipes/${id}`);
    } else {
      navigate('/recipes');
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">
        {isEditMode ? 'Edit Recipe' : 'Create New Recipe'}
      </h1>

      {submitError && (
        <Alert variant="error" className="mb-6" onDismiss={() => setSubmitError(null)}>
          {submitError}
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-8">
        {/* ---- Title ---- */}
        <FormField
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleFieldChange}
          error={errors.title}
          required
          placeholder="Enter recipe title"
        />

        {/* ---- Description ---- */}
        <FormField
          label="Description"
          name="description"
          as="textarea"
          value={formData.description}
          onChange={handleFieldChange}
          placeholder="Describe your recipe..."
        />

        {/* ---- Ingredients ---- */}
        <fieldset>
          <legend className="text-sm font-medium text-slate-700 mb-2">
            Ingredients <span className="text-red-500 ml-0.5">*</span>
          </legend>
          <div className="space-y-3">
            {formData.ingredients.map((ingredient, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <div className="flex-1">
                  <label htmlFor={`ingredient-${idx}`} className="sr-only">
                    Ingredient {idx + 1}
                  </label>
                  <input
                    id={`ingredient-${idx}`}
                    type="text"
                    value={ingredient}
                    onChange={(e) => handleIngredientChange(idx, e.target.value)}
                    placeholder={`Ingredient ${idx + 1}`}
                    className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 transition text-slate-800 bg-white ${
                      errors.ingredients ? 'border-red-500 focus:ring-red-500' : 'border-slate-300 focus:ring-primary-500 focus:border-primary-500'
                    }`}
                    aria-invalid={errors.ingredients ? 'true' : undefined}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeIngredient(idx)}
                  disabled={formData.ingredients.length <= 1}
                  className="flex-shrink-0 p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label={`Remove ingredient ${idx + 1}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
          {errors.ingredients && (
            <p role="alert" className="text-red-500 text-sm mt-1">{errors.ingredients}</p>
          )}
          <button
            type="button"
            onClick={addIngredient}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary-500 hover:text-primary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded px-2 py-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Ingredient
          </button>
        </fieldset>

        {/* ---- Steps ---- */}
        <fieldset>
          <legend className="text-sm font-medium text-slate-700 mb-2">
            Steps <span className="text-red-500 ml-0.5">*</span>
          </legend>
          <div className="space-y-3">
            {formData.steps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-2">
                {/* Step number */}
                <span className="flex-shrink-0 flex items-center justify-center h-8 w-8 mt-1 rounded-full bg-primary-100 text-primary-700 text-sm font-bold" aria-hidden="true">
                  {idx + 1}
                </span>
                <div className="flex-1">
                  <label htmlFor={`step-${idx}`} className="sr-only">
                    Step {idx + 1}
                  </label>
                  <textarea
                    id={`step-${idx}`}
                    rows={2}
                    value={step}
                    onChange={(e) => handleStepChange(idx, e.target.value)}
                    placeholder={`Describe step ${idx + 1}...`}
                    className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 transition text-slate-800 bg-white ${
                      errors.steps ? 'border-red-500 focus:ring-red-500' : 'border-slate-300 focus:ring-primary-500 focus:border-primary-500'
                    }`}
                    aria-invalid={errors.steps ? 'true' : undefined}
                  />
                </div>
                {/* Up / Down / Remove buttons */}
                <div className="flex flex-col gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => moveStep(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 rounded text-slate-400 hover:text-primary-500 hover:bg-primary-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label={`Move step ${idx + 1} up`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="18 15 12 9 6 15" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveStep(idx, 1)}
                    disabled={idx === formData.steps.length - 1}
                    className="p-1 rounded text-slate-400 hover:text-primary-500 hover:bg-primary-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label={`Move step ${idx + 1} down`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStep(idx)}
                    disabled={formData.steps.length <= 1}
                    className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1 disabled:opacity-30 disabled:cursor-not-allowed"
                    aria-label={`Remove step ${idx + 1}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
          {errors.steps && (
            <p role="alert" className="text-red-500 text-sm mt-1">{errors.steps}</p>
          )}
          <button
            type="button"
            onClick={addStep}
            className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary-500 hover:text-primary-600 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded px-2 py-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Step
          </button>
        </fieldset>

        {/* ---- Time & Servings row ---- */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField
            label="Prep Time (min)"
            name="prep_time"
            type="number"
            value={formData.prep_time}
            onChange={handleFieldChange}
            error={errors.prep_time}
            required
            placeholder="e.g. 15"
          />
          <FormField
            label="Cook Time (min)"
            name="cook_time"
            type="number"
            value={formData.cook_time}
            onChange={handleFieldChange}
            error={errors.cook_time}
            required
            placeholder="e.g. 30"
          />
          <FormField
            label="Servings"
            name="servings"
            type="number"
            value={formData.servings}
            onChange={handleFieldChange}
            error={errors.servings}
            required
            placeholder="e.g. 4"
          />
        </div>

        {/* ---- Tags ---- */}
        {availableTags.length > 0 && (
          <fieldset>
            <legend className="text-sm font-medium text-slate-700 mb-2">Tags</legend>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => {
                const isSelected = formData.tags.includes(tag.id);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                      isSelected
                        ? 'bg-primary-500 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    aria-pressed={isSelected}
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* ---- Actions ---- */}
        <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="inline-flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                  <path d="M12 2a10 10 0 0 1 10 10" strokeOpacity="1" />
                </svg>
                {isEditMode ? 'Updating...' : 'Creating...'}
              </span>
            ) : isEditMode ? (
              'Update Recipe'
            ) : (
              'Create Recipe'
            )}
          </Button>
          <Button type="button" variant="ghost" onClick={handleCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
