import type { Filter } from '../state/types';
import { useTodos } from '../state/TodoProvider';
import { activeCount } from '../state/selectors';

const FILTERS: ReadonlyArray<{ value: Filter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export function Footer({
  filter,
  onFilterChange,
}: {
  filter: Filter;
  onFilterChange: (filter: Filter) => void;
}) {
  const todos = useTodos();
  const count = activeCount(todos);

  return (
    <footer className="footer">
      <span className="footer__count">
        {count} {count === 1 ? 'item' : 'items'} left
      </span>
      <div className="footer__filters" role="group" aria-label="Filter todos">
        {FILTERS.map(({ value, label }) => {
          const selected = value === filter;
          return (
            <button
              key={value}
              type="button"
              className={selected ? 'filter filter--active' : 'filter'}
              aria-pressed={selected}
              onClick={() => onFilterChange(value)}
            >
              {label}
            </button>
          );
        })}
      </div>
    </footer>
  );
}
