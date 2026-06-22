import { useRef, useCallback } from 'react';
import PropTypes from 'prop-types';

/* ---- tab style lookup ---- */
const TAB_STYLES = {
  active:
    'border-b-2 border-primary-500 text-primary-600 font-medium',
  inactive:
    'border-b-2 border-transparent text-slate-500 hover:text-slate-700',
};

/**
 * Tabs — accessible tab navigation with arrow-key support.
 */
export function Tabs({ tabs, activeTab, onTabChange }) {
  const tabRefs = useRef([]);

  const focusTab = useCallback(
    (index) => {
      const clamped = ((index % tabs.length) + tabs.length) % tabs.length;
      tabRefs.current[clamped]?.focus();
    },
    [tabs.length],
  );

  const handleKeyDown = useCallback(
    (e, index) => {
      let handled = true;
      switch (e.key) {
        case 'ArrowRight':
          focusTab(index + 1);
          break;
        case 'ArrowLeft':
          focusTab(index - 1);
          break;
        case 'Home':
          focusTab(0);
          break;
        case 'End':
          focusTab(tabs.length - 1);
          break;
        default:
          handled = false;
      }
      if (handled) e.preventDefault();
    },
    [focusTab, tabs.length],
  );

  return (
    <div role="tablist" className="flex border-b border-slate-200">
      {tabs.map((tab, index) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            role="tab"
            type="button"
            id={`tab-${tab.id}`}
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`px-4 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-[-2px] ${isActive ? TAB_STYLES.active : TAB_STYLES.inactive}`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  activeTab: PropTypes.string.isRequired,
  onTabChange: PropTypes.func.isRequired,
};
