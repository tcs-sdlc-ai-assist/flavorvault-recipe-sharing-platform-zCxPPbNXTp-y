import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useToast } from '../contexts/ToastContext.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Alert } from '../components/ui/Alert.jsx';

/** Basic email regex for client-side validation. */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Initial form state. */
const INITIAL_FORM = {
  displayName: '',
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
};

/**
 * ChefHatIcon — inline SVG chef hat icon for the FlavorVault brand.
 */
function ChefHatIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-10 w-10 text-primary-500"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6z" />
      <line x1="6" y1="17" x2="18" y2="17" />
    </svg>
  );
}

/**
 * validate — runs client-side validation on the registration form.
 * @param {object} formData
 * @returns {object} errors keyed by field name
 */
function validate(formData) {
  const errors = {};

  if (!formData.displayName.trim()) {
    errors.displayName = 'Display name is required.';
  }

  if (!formData.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(formData.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!formData.username.trim()) {
    errors.username = 'Username is required.';
  }

  if (!formData.password) {
    errors.password = 'Password is required.';
  } else if (formData.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!formData.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

/**
 * RegisterPage — FlavorVault registration page with gradient background,
 * centered card, per-field validation, and redirect for authenticated users.
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  /* ---- redirect if already authenticated ---- */
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/recipes');
    }
  }, [isAuthenticated, navigate]);

  /**
   * handleChange — updates a single field in formData and clears its error.
   * @param {React.ChangeEvent<HTMLInputElement>} e
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    /* clear field error on change */
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  /**
   * handleSubmit — validates, calls register, handles success/error.
   * @param {React.FormEvent} e
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    /* ---- client-side validation ---- */
    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await register({
        displayName: formData.displayName.trim(),
        email: formData.email.trim(),
        username: formData.username.trim(),
        password: formData.password,
      });

      if (result.status === 'success') {
        addToast('Registration successful! Please log in.', 'success');
        navigate('/login');
      } else {
        /* map server message to field-level or general error */
        const msg = result.message || 'Registration failed. Please try again.';
        if (msg.toLowerCase().includes('username')) {
          setErrors((prev) => ({ ...prev, username: msg }));
        } else if (msg.toLowerCase().includes('email')) {
          setErrors((prev) => ({ ...prev, email: msg }));
        } else {
          setServerError(msg);
        }
      }
    } catch (err) {
      setServerError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-pink-500 to-red-500 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8">
        {/* ---- logo / title ---- */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary-50 mb-3">
            <ChefHatIcon />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">FlavorVault</h1>
          <p className="text-sm text-slate-500 mt-1">Create your account</p>
        </div>

        {/* ---- server error alert ---- */}
        {serverError && (
          <Alert
            variant="error"
            onDismiss={() => setServerError('')}
            className="mb-4"
          >
            {serverError}
          </Alert>
        )}

        {/* ---- registration form ---- */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <FormField
            label="Display Name"
            name="displayName"
            type="text"
            value={formData.displayName}
            onChange={handleChange}
            placeholder="Your display name"
            required
            error={errors.displayName}
            disabled={isSubmitting}
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            error={errors.email}
            disabled={isSubmitting}
          />

          <FormField
            label="Username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleChange}
            placeholder="Choose a username"
            required
            error={errors.username}
            disabled={isSubmitting}
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Min. 6 characters"
            required
            error={errors.password}
            disabled={isSubmitting}
          />

          <FormField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Re-enter your password"
            required
            error={errors.confirmPassword}
            disabled={isSubmitting}
          />

          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            className="w-full mt-2"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                {/* spinner icon */}
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Creating account…
              </span>
            ) : (
              'Create Account'
            )}
          </Button>
        </form>

        {/* ---- login link ---- */}
        <p className="text-center text-sm text-slate-600 mt-6">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-primary-500 hover:text-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1 rounded transition-colors"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
