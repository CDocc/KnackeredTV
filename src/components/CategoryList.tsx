import React from 'react';

import type { FavoriteKind } from './FavoritesContext';
import { useParental } from './ParentalContext';

interface CategoryListProps {
  kind: FavoriteKind;
  categories: any[];
  selected: string | null;
  onSelect: (id: string) => void;
}

export const CategoryList = ({ kind, categories, selected, onSelect }: CategoryListProps) => {
  const { hasPin, unlocked, isCategoryLocked, toggleCategoryLock } = useParental();
  return (
    <div className="w-64 flex-shrink-0 glass-panel p-4 overflow-y-auto">
      <h3 className="font-semibold mb-4 text-lg text-tv-text">Categories</h3>
      <div className="space-y-3">
        {categories.map((category) => {
          const id = String(category.category_id);
          const locked = isCategoryLocked(kind, id);
          return (
            <div key={id} className="flex items-stretch gap-1">
              <button
                onClick={() => onSelect(id)}
                tabIndex={0}
                className={`flex-1 min-w-0 text-left px-4 py-4 rounded-tv-tile text-base font-medium transition-all focus:outline-none focus:border-tv-accent focus-visible:border-tv-accent
                  ${
                    selected === id
                      ? 'bg-tv-primary text-white border border-transparent shadow-tv-glow'
                      : 'text-tv-muted hover:text-tv-text hover:bg-tv-pill/60 border border-transparent'
                  }`}
              >
                {locked && '🔒 '}
                {category.category_name}
              </button>
              {hasPin && unlocked && (
                <button
                  onClick={() => toggleCategoryLock(kind, id)}
                  title={locked ? 'Remove PIN lock' : 'Lock with PIN'}
                  tabIndex={-1}
                  className="px-2 rounded-tv-tile text-tv-muted hover:text-tv-text hover:bg-tv-pill focus:outline-none"
                >
                  {locked ? '🔓' : '🔒'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
