import { MapPin, Plus, Edit } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVenues } from '../hooks/useVenues';

export function VenuePage() {
  const navigate = useNavigate();
  const { venues, isLoading } = useVenues();

  return (
    <div className="max-w-full">
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                <MapPin className="h-5 w-5 text-rose-500" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Venues</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Manage your wedding venues and locations
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate('/venue-edit')}
                className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-lg transition-all shadow-sm hover:shadow-md text-sm"
              >
                <Plus className="h-4 w-4" />
                Add Venue
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500" />
          </div>
        ) : venues?.length === 0 ? (
          <div className="text-center py-12">
            <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-xl w-fit mx-auto mb-3">
              <MapPin className="h-10 w-10 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">No venues found</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Add your first venue to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {venues?.map((venue) => (
              <div
                key={venue._id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
                    <MapPin className="h-5 w-5 text-rose-500" />
                  </div>
                  <button
                    onClick={() => navigate(`/venue-edit?id=${venue._id}`)}
                    className="p-2 text-gray-600 hover:text-rose-600 dark:text-gray-400 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {venue.name}
                </h3>
                {venue.ceremonyStartTime && (
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Ceremony: {new Date(venue.ceremonyStartTime).toLocaleString()}
                  </p>
                )}
                {venue.receptionStartTime && (
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Reception: {new Date(venue.receptionStartTime).toLocaleString()}
                  </p>
                )}
                {venue.notes && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{venue.notes}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
