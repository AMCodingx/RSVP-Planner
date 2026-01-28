import { Users, Plus } from 'lucide-react';

interface GuestEmptyStateProps {
  onAddClick: () => void;
}

/**
 * GuestEmptyState - Shown when no guests exist
 *
 * Features:
 * - Clear call-to-action
 * - Opens add guest modal on click
 * - No page reload required
 */
export function GuestEmptyState({ onAddClick }: GuestEmptyStateProps) {
  return (
    <div className="text-center py-12">
      <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-xl w-fit mx-auto mb-3">
        <Users className="h-10 w-10 text-gray-400 dark:text-gray-500" />
      </div>
      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">No guests found</p>
      <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
        Add your first guest to get started
      </p>
      <button
        onClick={onAddClick}
        className="inline-flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-colors text-sm"
      >
        <Plus className="h-4 w-4" />
        Add Guest
      </button>
    </div>
  );
}
