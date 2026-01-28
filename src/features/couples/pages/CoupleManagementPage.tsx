import { User, Plus } from 'lucide-react';
import { useCouples } from '../hooks/useCouples';

export function CoupleManagementPage() {
  const { couples, isLoading } = useCouples();

  return (
    <div className="max-w-full">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                <User className="h-5 w-5 text-rose-500" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Couple Management
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Manage wedding couples and their details
                </p>
              </div>
            </div>
            <button
              onClick={() => console.log('Add couple')}
              className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all shadow-sm hover:shadow-md text-sm"
            >
              <Plus className="h-4 w-4" />
              Add Couple
            </button>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
          </div>
        ) : couples?.length === 0 ? (
          <div className="text-center py-12">
            <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-xl w-fit mx-auto mb-3">
              <User className="h-10 w-10 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">No couples found</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Add your first couple to get started</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50/80 dark:bg-gray-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Partner 1
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Partner 2
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
                    Wedding Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                {couples?.map((couple) => (
                  <tr key={couple._id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        {couple.partner1FirstName} {couple.partner1LastName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">
                        {couple.partner2FirstName} {couple.partner2LastName}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600 dark:text-gray-300">
                        {couple.weddingDate
                          ? new Date(couple.weddingDate).toLocaleDateString()
                          : 'Not set'}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
