import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, ChevronDown, Filter } from 'lucide-react';

interface FilterOption {
  id: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'dateRange' | 'multiSelect';
  placeholder?: string;
  options?: Array<{ value: string; label: string }>;
}

interface AdvancedFilterProps {
  filters: FilterOption[];
  onFilterChange: (filters: Record<string, any>) => void;
  onReset: () => void;
}

/**
 * Advanced Filter Component
 * Reusable component for implementing advanced filtering across admin pages
 * Supports text search, date ranges, multi-select, and custom filters
 */
export const AdvancedFilter: React.FC<AdvancedFilterProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [activeFiltersCount, setActiveFiltersCount] = useState(0);

  const handleFilterChange = (filterId: string, value: any) => {
    const newValues = { ...filterValues, [filterId]: value };
    setFilterValues(newValues);

    // Count active filters
    const count = Object.values(newValues).filter(
      (v) => v !== '' && v !== null && v !== undefined && (!Array.isArray(v) || v.length > 0)
    ).length;
    setActiveFiltersCount(count);

    onFilterChange(newValues);
  };

  const handleReset = () => {
    setFilterValues({});
    setActiveFiltersCount(0);
    onReset();
  };

  return (
    <Card className="border-0 shadow-sm">
      <div className="p-4">
        {/* Filter Header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-slate-600" />
            <span className="font-medium text-slate-900">Advanced Filters</span>
            {activeFiltersCount > 0 && (
              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                {activeFiltersCount} active
              </span>
            )}
          </div>
          <ChevronDown
            className={`w-5 h-5 text-slate-600 transition-transform ${
              isExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* Filter Controls */}
        {isExpanded && (
          <div className="mt-4 pt-4 border-t border-slate-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filters.map((filter) => (
                <div key={filter.id}>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    {filter.label}
                  </label>

                  {filter.type === 'text' && (
                    <Input
                      type="text"
                      placeholder={filter.placeholder}
                      value={filterValues[filter.id] || ''}
                      onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                      className="w-full"
                    />
                  )}

                  {filter.type === 'date' && (
                    <Input
                      type="date"
                      value={filterValues[filter.id] || ''}
                      onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                      className="w-full"
                    />
                  )}

                  {filter.type === 'dateRange' && (
                    <div className="flex gap-2">
                      <Input
                        type="date"
                        placeholder="From"
                        value={filterValues[`${filter.id}_from`] || ''}
                        onChange={(e) =>
                          handleFilterChange(`${filter.id}_from`, e.target.value)
                        }
                        className="flex-1"
                      />
                      <Input
                        type="date"
                        placeholder="To"
                        value={filterValues[`${filter.id}_to`] || ''}
                        onChange={(e) => handleFilterChange(`${filter.id}_to`, e.target.value)}
                        className="flex-1"
                      />
                    </div>
                  )}

                  {filter.type === 'select' && filter.options && (
                    <select
                      value={filterValues[filter.id] || ''}
                      onChange={(e) => handleFilterChange(filter.id, e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All {filter.label}</option>
                      {filter.options.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}

                  {filter.type === 'multiSelect' && filter.options && (
                    <div className="space-y-2 max-h-40 overflow-y-auto border border-slate-300 rounded-lg p-2">
                      {filter.options.map((option) => (
                        <label
                          key={option.value}
                          className="flex items-center gap-2 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            value={option.value}
                            checked={
                              Array.isArray(filterValues[filter.id])
                                ? filterValues[filter.id].includes(option.value)
                                : false
                            }
                            onChange={(e) => {
                              const current = Array.isArray(filterValues[filter.id])
                                ? filterValues[filter.id]
                                : [];
                              const updated = e.target.checked
                                ? [...current, option.value]
                                : current.filter((v: string) => v !== option.value);
                              handleFilterChange(filter.id, updated);
                            }}
                            className="rounded"
                          />
                          <span className="text-sm text-slate-700">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            {activeFiltersCount > 0 && (
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="text-slate-600"
                >
                  <X className="w-4 h-4 mr-1" />
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
};

export default AdvancedFilter;
