import React from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

export type SortOrder = 'asc' | 'desc' | null;

interface SortableHeaderProps {
  label: string;
  sortKey: string;
  currentSortKey: string | null;
  currentSortOrder: SortOrder;
  onSort: (key: string, order: SortOrder) => void;
  className?: string;
}

/**
 * Sortable Header Component
 * Provides visual feedback for column sorting
 * Click to toggle sort order: asc -> desc -> none
 */
export const SortableHeader: React.FC<SortableHeaderProps> = ({
  label,
  sortKey,
  currentSortKey,
  currentSortOrder,
  onSort,
  className = '',
}) => {
  const isActive = currentSortKey === sortKey;

  const handleClick = () => {
    if (isActive) {
      // Toggle sort order
      const nextOrder: SortOrder = currentSortOrder === 'asc' ? 'desc' : currentSortOrder === 'desc' ? null : 'asc';
      onSort(sortKey, nextOrder);
    } else {
      // Start with ascending sort
      onSort(sortKey, 'asc');
    }
  };

  const getSortIcon = () => {
    if (!isActive) {
      return <ChevronsUpDown className="w-4 h-4 text-slate-400" />;
    }
    return currentSortOrder === 'asc' ? (
      <ChevronUp className="w-4 h-4 text-blue-600" />
    ) : (
      <ChevronDown className="w-4 h-4 text-blue-600" />
    );
  };

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-2 cursor-pointer hover:text-blue-600 transition-colors ${
        isActive ? 'text-blue-600' : 'text-slate-900'
      } ${className}`}
      title={`Sort by ${label}`}
    >
      {label}
      {getSortIcon()}
    </button>
  );
};

export default SortableHeader;
