import PropTypes from 'prop-types';

/**
 * Pagination — page navigation controls with previous/next buttons and numbered pages.
 * Does not render if totalPages <= 1.
 */
export function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  /**
   * Build the array of page numbers to display (up to 5 around current, with ellipsis).
   * @returns {Array<number|string>}
   */
  function getPageNumbers() {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    // Always show first page
    pages.push(1);

    let start = Math.max(2, currentPage - 1);
    let end = Math.min(totalPages - 1, currentPage + 1);

    // Adjust window to show 3 middle pages
    if (currentPage <= 3) {
      start = 2;
      end = 4;
    } else if (currentPage >= totalPages - 2) {
      start = totalPages - 3;
      end = totalPages - 1;
    }

    if (start > 2) {
      pages.push('start-ellipsis');
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < totalPages - 1) {
      pages.push('end-ellipsis');
    }

    // Always show last page
    pages.push(totalPages);

    return pages;
  }

  const pageNumbers = getPageNumbers();

  const buttonBase =
    'inline-flex items-center justify-center min-w-[40px] h-10 rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2';

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center justify-center gap-2">
        {/* ---- Previous button ---- */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`${buttonBase} px-3 ${
            currentPage === 1
              ? 'text-slate-300 cursor-not-allowed'
              : 'text-slate-700 hover:bg-slate-100'
          } bg-white border border-slate-200`}
          aria-label="Go to previous page"
        >
          {/* Left arrow SVG */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* ---- Page numbers ---- */}
        {pageNumbers.map((page) => {
          if (typeof page === 'string') {
            return (
              <span
                key={page}
                className="inline-flex items-center justify-center min-w-[40px] h-10 text-sm text-slate-400"
                aria-hidden="true"
              >
                &hellip;
              </span>
            );
          }

          const isCurrent = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              disabled={isCurrent}
              className={`${buttonBase} ${
                isCurrent
                  ? 'bg-primary-500 text-white border border-primary-500 cursor-default'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
              aria-label={`Go to page ${page}`}
              aria-current={isCurrent ? 'page' : undefined}
            >
              {page}
            </button>
          );
        })}

        {/* ---- Next button ---- */}
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className={`${buttonBase} px-3 ${
            currentPage === totalPages
              ? 'text-slate-300 cursor-not-allowed'
              : 'text-slate-700 hover:bg-slate-100'
          } bg-white border border-slate-200`}
          aria-label="Go to next page"
        >
          {/* Right arrow SVG */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* ---- Page info text ---- */}
      <p className="text-sm text-slate-500">
        Page {currentPage} of {totalPages}
      </p>
    </div>
  );
}

Pagination.propTypes = {
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
};
