import { Calendar, ArrowRight } from 'lucide-react';

export function EmptyState() {
  const navigateToGuests = () => {
    window.location.href = '/guests';
  };

  return (
    <div className="text-center py-12">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-10 border border-gray-200 dark:border-gray-700 max-w-xl mx-auto">
        <div className="p-3 bg-rose-50 dark:bg-rose-900/20 rounded-xl inline-block mb-4">
          <Calendar className="h-12 w-12 text-rose-500" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Ready to Start Planning?
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          Your dashboard will come to life once you start adding guests to your wedding.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={navigateToGuests}
            className="px-4 py-2 bg-rose-500 text-white rounded-lg hover:bg-rose-600 transition-colors font-medium text-sm inline-flex items-center justify-center gap-2"
          >
            Add Your First Guests
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={navigateToGuests}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium text-sm"
          >
            Manage Guest List
          </button>
        </div>
      </div>
    </div>
  );
}
