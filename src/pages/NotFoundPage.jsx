import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';

/**
 * NotFoundPage — 404 page with illustration and link back to recipes.
 */
export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        {/* ---- Large 404 text ---- */}
        <p className="text-8xl font-bold text-slate-200 select-none" aria-hidden="true">
          404
        </p>

        {/* ---- SVG illustration: plate with utensils ---- */}
        <div className="flex justify-center my-6">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-24 w-24 text-slate-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {/* Plate */}
            <circle cx="12" cy="13" r="9" />
            <circle cx="12" cy="13" r="5" />
            {/* Fork */}
            <line x1="3" y1="1" x2="3" y2="6" />
            <line x1="1" y1="1" x2="1" y2="4" />
            <line x1="5" y1="1" x2="5" y2="4" />
            <line x1="1" y1="4" x2="5" y2="4" />
            {/* Knife */}
            <line x1="21" y1="1" x2="21" y2="6" />
            <path d="M19 1c0 1.5 2 3 2 3s2-1.5 2-3" />
            {/* Question mark in center */}
            <path d="M10.5 11.5a1.5 1.5 0 1 1 2.1 1.4c-.4.2-.6.5-.6.9" />
            <circle cx="12" cy="15" r="0.3" fill="currentColor" />
          </svg>
        </div>

        {/* ---- Heading ---- */}
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Page Not Found</h1>

        {/* ---- Description ---- */}
        <p className="text-slate-500 mb-8">
          The recipe you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>

        {/* ---- CTA ---- */}
        <Link to="/recipes">
          <Button variant="primary" size="lg">
            <span className="inline-flex items-center gap-2">
              {/* Arrow left SVG */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              Browse Recipes
            </span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
